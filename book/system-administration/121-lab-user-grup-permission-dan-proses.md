# Lab: User, Grup, Permission, dan Proses

Lab ini menyiapkan ruang kerja bersama untuk tim operasi, lalu mengelola proses di sistem: membuat grup dan user, mengatur setgid dan ACL, membuktikan akses dari akun berbeda, serta mengubah prioritas dan mengirim sinyal ke proses uji.

## Tujuan

Membuat user dan grup lokal, mengatur permission direktori bersama, menambahkan ACL untuk user di luar grup, memantau serta menghentikan proses dengan `ps`, `renice`, dan `kill`.

## Persiapan

Ambil snapshot VM RHEL 9 yang boleh diubah. Pastikan nama `opslab`, `op1`, `op2`, dan `op3` belum ada:

```bash
getent group opslab || echo "grup belum ada"
for u in op1 op2 op3; do getent passwd "$u" || echo "$u belum ada"; done
```

Jika salah satu sudah ada, pilih nama lain atau sesuaikan langkah dan kriteria. Periksa juga direktori target: `ls -ld /srv/opslab 2>/dev/null || echo "direktori belum ada"`.

## Langkah 1: membuat grup dan user

```bash
sudo groupadd opslab
sudo useradd -m -G opslab op1
sudo useradd -m -G opslab op2
sudo useradd -m op3
id op1
id op3
```

Checkpoint: `id op1` memuat `opslab`, sedangkan `id op3` tidak. Akun baru belum memiliki password dan tidak perlu login interaktif.

## Langkah 2: direktori bersama dan ACL

```bash
sudo mkdir -p /srv/opslab
sudo chgrp opslab /srv/opslab
sudo chmod 2770 /srv/opslab
sudo setfacl -m u:op3:r-x /srv/opslab
ls -ld /srv/opslab
getfacl -c /srv/opslab
```

Checkpoint: `ls -ld` menunjukkan `drwxrws---` dengan grup `opslab`, dan `getfacl` menampilkan entri `user:op3:r-x`. Bit setgid membuat file baru di dalam direktori mewarisi grup `opslab`.

## Langkah 3: menguji dari tiga akun

```bash
sudo -u op1 touch /srv/opslab/op1.txt
ls -l /srv/opslab/op1.txt
sudo -u op2 touch /srv/opslab/op2.txt && echo "op2 boleh menulis"
sudo -u op3 ls /srv/opslab > /dev/null && echo "op3 boleh membaca"
sudo -u op3 touch /srv/opslab/op3.txt 2>&1 || echo "op3 ditolak menulis"
sudo -u nobody ls /srv/opslab 2>&1 || echo "nobody ditolak"
```

Checkpoint: file `op1.txt` dimiliki grup `opslab`, `op2` berhasil menulis, `op3` hanya bisa membaca, dan `nobody` ditolak.

## Langkah 4: mengontrol proses

Jalankan proses latar belakang, periksa prioritasnya, ubah nice value, lalu kirim sinyal berhenti dan lanjut:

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

Contoh output (nilai dapat berbeda):

```text
$ ps -o pid,user,ni,stat,cmd -p "$PID"
    PID USER      NI STAT CMD
  14821 admin      0 T    sleep 600
$ sudo renice -n 10 -p "$PID"
14821 (process ID) old priority 0, new priority 10
```

`STAT` `T` berarti proses dihentikan dengan `SIGSTOP` dan dilanjutkan dengan `SIGCONT`. Setelah `kill`, proses `sleep` harus hilang.

## Kriteria verifikasi

- `getent group opslab` menampilkan `op1` dan `op2` sebagai anggota.
- `ls -ld /srv/opslab` menunjukkan grup `opslab` dan bit setgid.
- `getfacl -c /srv/opslab` memuat `user:op3:r-x`.
- File buatan `op1` bergrup `opslab`; `op3` tidak dapat menulis dan `nobody` tidak dapat membaca.
- Proses `sleep 600` sudah tidak berjalan dan tidak ada job latar belakang tersisa (`jobs`).

## Pembersihan dan pemulihan

Pastikan proses uji sudah berhenti, lalu kembalikan sistem ke snapshot atau hapus objek lab:

```bash
ps -u "$USER" -o pid,stat,cmd | grep '[s]leep 600' || echo "tidak ada proses uji"
sudo userdel -r op1
sudo userdel -r op2
sudo userdel -r op3
sudo groupdel opslab
sudo rm -rf /srv/opslab
```

> [!CAUTION]
> `userdel -r` menghapus direktori home user tersebut. Pastikan hanya akun latihan yang dihapus dan tidak ada data lain di dalam home-nya.

Pelajaran terkait: [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), dan [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file).
