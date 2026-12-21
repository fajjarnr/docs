# Lab: User, Grup, Permission, dan Proses

Lab ini menyiapkan ruang kerja bersama untuk dua tim berbeda, lalu menguji izinnya dari beberapa akun. Di bagian kedua Anda memburu proses pemakan CPU, mengatur kebijakan kata sandi seorang administrator database, dan merangkai izin setgid, sticky bit, serta akses orang lain pada direktori home.

## Tujuan

- Membuat grup dengan GID tertentu dan user dengan grup tambahan.
- Mengatur umur kata sandi, hak `sudo`, dan umask lewat berkas startup.
- Merangkai setgid, sticky bit, dan izin orang lain pada direktori bersama.
- Menguji akses dengan `sudo -u` dari beberapa akun.
- Menemukan proses dengan pemakaian CPU tertinggi, mengubah prioritas, dan mengirim sinyal.

## Persiapan

Ambil snapshot VM RHEL 9 yang boleh diubah. Pastikan nama yang akan dipakai belum ada:

```bash
getent group opslab || echo "grup opslab belum ada"
getent group database || echo "grup database belum ada"
for u in op1 op2 op3 dbadmin1; do getent passwd "$u" || echo "$u belum ada"; done
ls -ld /srv/opslab 2>/dev/null || echo "direktori belum ada"
```

Jika salah satu sudah ada, pilih nama lain atau sesuaikan langkah dan kriteria. Siapkan pula sesi konsol atau terminal kedua dengan hak `sudo` karena lab akan mengubah konfigurasi `sudoers`.

## Langkah 1: Grup dan user untuk direktori bersama

```bash
sudo groupadd opslab
sudo useradd -m -G opslab op1
sudo useradd -m -G opslab op2
sudo useradd -m op3
id op1
id op3
```

Checkpoint: `id op1` memuat `opslab`, sedangkan `id op3` tidak. Akun baru belum memerlukan kata sandi karena pengujian dilakukan dengan `sudo -u`.

## Langkah 2: Direktori bersama dan ACL

```bash
sudo mkdir -p /srv/opslab
sudo chgrp opslab /srv/opslab
sudo chmod 2770 /srv/opslab
sudo setfacl -m u:op3:r-x /srv/opslab
ls -ld /srv/opslab
getfacl -c /srv/opslab
```

`ls -ld` menunjukkan `drwxrws---` dengan grup `opslab`, dan `getfacl` menampilkan entri `user:op3:r-x`. Bit setgid membuat berkas baru mewarisi grup `opslab`.

## Langkah 3: Uji dari empat akun

```bash
sudo -u op1 touch /srv/opslab/op1.txt
ls -l /srv/opslab/op1.txt
sudo -u op2 touch /srv/opslab/op2.txt && echo "op2 boleh menulis"
sudo -u op3 ls /srv/opslab > /dev/null && echo "op3 boleh membaca"
sudo -u op3 touch /srv/opslab/op3.txt 2>&1 || echo "op3 ditolak menulis"
sudo -u nobody ls /srv/opslab 2>&1 || echo "nobody ditolak"
```

Checkpoint: berkas `op1.txt` bergrup `opslab`, `op2` berhasil menulis, `op3` hanya membaca, dan `nobody` ditolak.

## Langkah 4: Temukan proses pemakan CPU

Jalankan `top` di terminal, amati kolom `%CPU`, lalu tekan `k` untuk mengirim sinyal ke PID yang paling atas. Tekan Enter bila PID yang disarankan sudah benar, pilih sinyal `15/sigterm`, lalu tekan `q` untuk keluar:

```bash
top
```

```text
PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
2303 student   20   0  217048    944    876 R  99.7   0.1 100:11.64 dd
```

Nilai PID dan persentase akan berbeda di setiap sistem. Jika tidak ada proses uji yang jelas, jalankan `dd if=/dev/zero of=/dev/null &` dari terminal lain, hentikan lewat `top`, lalu pastikan job-nya hilang.

## Langkah 5: Grup database dan kebijakan kata sandi

Buat grup dengan GID yang ditentukan dan akun yang melengkapinya:

```bash
sudo groupadd -g 50000 database
sudo useradd -G database dbadmin1
sudo passwd dbadmin1
sudo chage -d 0 dbadmin1
sudo chage -m 10 dbadmin1
sudo chage -M 30 dbadmin1
sudo chage -l dbadmin1
```

`chage -d 0` memaksa ganti kata sandi pada login pertama, `-m 10` menetapkan umur minimal sepuluh hari, dan `-M 30` umur maksimal tiga puluh hari. Gunakan kata sandi yang memenuhi kebijakan organisasi; contoh di laboratorium sering memakai `redhat`, yang memicu peringatan `BAD PASSWORD` tetapi tetap diterima oleh `passwd`.

Berikan hak `sudo` lewat berkas di `/etc/sudoers.d`, bukan dengan mengubah berkas utama:

```bash
sudo visudo -f /etc/sudoers.d/dbadmin1
```

Isi berkas:

```text
dbadmin1 ALL=(ALL) ALL
```

Atur umask bawaan akun ini dengan menambahkan baris ke `.bashrc` lalu memuatnya kembali:

```bash
sudo -u dbadmin1 bash -c 'echo "umask 007" >> ~/.bashrc'
sudo -u dbadmin1 bash -c 'source ~/.bashrc && umask'
```

Keluaran terakhir harus `0007`, sehingga berkas baru memberi akses penuh kepada grup.

## Langkah 6: Direktori dengan setgid, sticky bit, dan akses terbaca

```bash
sudo mkdir -p /home/dbadmin1/review2
sudo chown dbadmin1:database /home/dbadmin1/review2
sudo chmod g=rwx /home/dbadmin1/review2
sudo chmod o+t /home/dbadmin1/review2
sudo chmod g+s /home/dbadmin1/review2
sudo chmod o+rx /home/dbadmin1/review2
sudo chmod o+x /home/dbadmin1
ls -ld /home/dbadmin1/review2
ls -ld /home/dbadmin1
```

Contoh keluaran (nilai dapat berbeda):

```text
drwxrwsr-t. 2 dbadmin1 database 28 Aug 15 16:15 /home/dbadmin1/review2
drwx-----x. 3 dbadmin1 dbadmin1 98 Aug 12 21:13 /home/dbadmin1
```

Bit setgid membuat berkas baru mewarisi grup `database` dari siapa pun yang membuatnya. Sticky bit membatasi penghapusan hanya pada berkas milik sendiri. Izin `o+rx` pada direktori kerja membolehkan pengguna lain masuk dan melihat isinya, sedangkan `o+x` pada `/home/dbadmin1` hanya memberi izin lewat tanpa mengizinkan daftar isi home.

## Langkah 7: Kontrol proses uji

```bash
sleep 600 &
PID=$!
ps -o pid,user,ni,stat,cmd -p "$PID"
sudo renice -n 10 -p "$PID"
kill -STOP "$PID"
ps -o pid,ni,stat -p "$PID"
kill -CONT "$PID"
kill "$PID"
sleep 1
ps -p "$PID" > /dev/null 2>&1 || echo "proses sudah berhenti"
```

```text
$ sudo renice -n 10 -p "$PID"
14821 (process ID) old priority 0, new priority 10
```

`STAT` berisi `T` saat proses dihentikan dengan `SIGSTOP`, lalu kembali normal setelah `SIGCONT`. Setelah `kill`, proses `sleep` harus hilang.

## Kriteria verifikasi

- `getent group opslab` menampilkan `op1` dan `op2` sebagai anggota, sedangkan `getent group database` menampilkan GID 50000.
- `ls -ld /srv/opslab` menunjukkan grup `opslab` dan bit setgid; `getfacl -c` memuat `user:op3:r-x`.
- `op3` tidak dapat menulis ke direktori bersama dan `nobody` tidak dapat membacanya.
- `chage -l dbadmin1` menunjukkan umur minimal 10 dan maksimal 30 hari.
- `ls -ld /home/dbadmin1/review2` menunjukkan grup `database`, bit setgid, dan sticky bit.
- `id dbadmin1` tidak otomatis memuat `wheel`, tetapi berkas sudoers memberinya hak penuh.
- Proses `sleep 600` sudah berhenti dan tidak ada job latar belakang tersisa (`jobs`).

## Pembersihan dan pemulihan

Pastikan proses uji sudah berhenti, lalu hapus objek lab atau kembalikan ke snapshot:

```bash
ps -u "$USER" -o pid,stat,cmd | grep '[s]leep 600' || echo "tidak ada proses uji"
sudo userdel -r op1
sudo userdel -r op2
sudo userdel -r op3
sudo userdel -r dbadmin1
sudo groupdel opslab
sudo groupdel database
sudo rm -rf /srv/opslab
sudo rm -f /etc/sudoers.d/dbadmin1
```

> [!CAUTION]
> `userdel -r` menghapus direktori home user. Pastikan hanya akun latihan yang dihapus dan tidak ada data lain di dalamnya.

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), dan [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file).
