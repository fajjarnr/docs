# Guided Exercise: Mengelola Grup Lokal

Latihan ini membuat dua grup tambahan, memasukkan tiga user ke masing-masing grup, memberi salah satu grup hak sudo lewat drop-in, lalu menguji dan membersihkan semuanya. Anda memerlukan akses sudo dan sebaiknya bekerja dari akun biasa. Konsepnya ada di [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal).

Di lingkungan kelas RH124, jalankan `lab start users-group` dan `lab finish users-group`. Pada VM lokal, ikuti persiapan dan pembersihan di bawah.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat grup dengan GID tertentu atau otomatis, menambah anggota tanpa mengubah grup primer mereka, memberi hak administratif pada sebuah grup, mengganti nama grup, dan memahami kapan keanggotaan mulai berlaku. Pastikan grup `infra`, `infra-ops`, dan `pengelola` belum ada.

```bash
getent group infra infra-ops pengelola || echo "Grup latihan belum ada"
for u in pandu wulan eka dimas sinta raka; do id "$u" &>/dev/null || echo "$u belum ada"; done
whoami
```

Bila akun latihan belum ada, buatlah dengan `sudo useradd -m <nama>` terlebih dahulu. Grup primer tiap user tidak diubah selama latihan ini.

## Langkah 1: Membuat dua grup

Buat `infra` dengan GID 30000 secara eksplisit, lalu `pengelola` tanpa menentukan GID sehingga sistem yang memilih.

```bash
sudo groupadd -g 30000 infra
sudo groupadd pengelola
tail -n 4 /etc/group
```

Contoh output (nilai dapat berbeda):

```text
infra:x:30000:
pengelola:x:30001:
```

## Langkah 2: Memasukkan anggota ke grup infra

Tambahkan `pandu`, `wulan`, dan `eka` sebagai anggota tambahan, lalu periksa bahwa grup primer mereka tetap nama masing-masing.

```bash
sudo usermod -aG infra pandu
sudo usermod -aG infra wulan
sudo usermod -aG infra eka
id pandu
id wulan
id eka
```

```text
uid=1002(pandu) gid=1002(pandu) groups=1002(pandu),30000(infra)
uid=1003(wulan) gid=1003(wulan) groups=1003(wulan),30000(infra)
uid=1004(eka) gid=1004(eka) groups=1004(eka),30000(infra)
```

## Langkah 3: Memberi hak sudo pada grup pengelola

Masukkan `dimas`, `sinta`, dan `raka` ke `pengelola`, lalu buat drop-in yang mengizinkan anggotanya menjalankan perintah apa pun sebagai user mana pun. Gunakan `visudo -f` agar sintaks diperiksa sebelum disimpan.

```bash
sudo usermod -aG pengelola dimas
sudo usermod -aG pengelola sinta
sudo usermod -aG pengelola raka
id sinta
sudo visudo -f /etc/sudoers.d/pengelola
```

Isi drop-in:

```text
%pengelola ALL=(ALL) ALL
```

Simpan, lalu cek mode dan sintaksnya.

```bash
ls -l /etc/sudoers.d/pengelola
sudo visudo -c
sudo chmod 0440 /etc/sudoers.d/pengelola
```

Pada buku RH124, baris yang sama ditambahkan dengan `echo "%pengelola ALL=(ALL) ALL" >> /etc/sudoers.d/pengelola`. Hasilnya identik, tetapi `visudo` memberi pemeriksaan sintaks sebelum file disimpan.

## Langkah 4: Menguji keanggotaan dan hak

Beralih ke `sinta` dengan password akunnya, lalu baca file aturan itu melalui `sudo`. Perintah tanpa sudo harus ditolak.

```bash
su - sinta
cat /etc/sudoers.d/pengelola
sudo cat /etc/sudoers.d/pengelola
exit
```

```text
$ cat /etc/sudoers.d/pengelola
cat: /etc/sudoers.d/pengelola: Permission denied
$ sudo cat /etc/sudoers.d/pengelola
[sudo] password for sinta: kata-sandi-sinta
%pengelola ALL=(ALL) ALL
```

## Langkah 5: Mengganti nama grup

Ganti nama `infra` menjadi `infra-ops`. Anggota tetap terjaga karena GID tidak berubah.

```bash
sudo groupmod -n infra-ops infra
getent group infra-ops
getent group infra || echo "Nama lama sudah tidak ada"
id pandu
```

Keanggotaan yang tadinya tercantum sebagai `30000(infra)` kini tampil sebagai `30000(infra-ops)` pada sesi baru.

## Langkah 6: Menguji newgrp

Coba shell dengan grup baru sebagai grup primer sementara, lalu keluar.

```bash
newgrp infra-ops
id -nG
exit
```

Di dalam shell itu, `infra-ops` muncul lebih awal dalam daftar grup aktif. Bila perintah meminta password grup, batalkan dengan `Ctrl+C`; anggota grup tidak seharusnya perlu password untuk `newgrp`.

## Kriteria verifikasi

```bash
getent group infra-ops
getent group pengelola
id pandu wulan eka
id dimas sinta raka
sudo cat /etc/sudoers.d/pengelola
sudo visudo -c
```

Hasil yang diharapkan: `infra-ops` memiliki GID 30000 dan tiga anggota; `pengelola` berisi tiga user; `id` menunjukkan grup primer tidak berubah; drop-in berisi `%pengelola ALL=(ALL) ALL`; dan `visudo -c` melaporkan `parsed OK`.

## Pembersihan dan pemulihan

Keluarkan akun dari kedua grup, hapus drop-in, lalu hapus grup. Jika ada user lain yang ditambahkan selama latihan, keluarkan juga sebelum menghapus.

```bash
sudo gpasswd -d pandu infra-ops
sudo gpasswd -d wulan infra-ops
sudo gpasswd -d eka infra-ops
sudo gpasswd -d dimas pengelola
sudo gpasswd -d sinta pengelola
sudo gpasswd -d raka pengelola
sudo rm -f /etc/sudoers.d/pengelola
sudo groupdel infra-ops
sudo groupdel pengelola
getent group infra-ops pengelola || echo "Grup latihan sudah dihapus"
```

> [!CAUTION]
> `groupdel` menghapus grup secara permanen. Pastikan grup bukan grup primer user mana pun dan tidak ada file yang masih membutuhkan GID tersebut. Bila `id -nG` pada shell lama masih menampilkan grup yang sudah dihapus, buka login shell baru; daftar grup di sesi lama belum diperbarui.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Mengelola Akun Grup Lokal](/system-administration/044-mengelola-akun-grup-lokal), dan [Lab: Mengelola User dan Grup Lokal](/system-administration/048-lab-mengelola-user-dan-grup-lokal).
