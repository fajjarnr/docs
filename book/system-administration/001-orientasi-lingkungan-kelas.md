# Orientasi Lingkungan Kelas

Sebelum menulis konfigurasi, Anda perlu tahu mesin mana yang sedang dipakai, akun apa yang dipakai untuk masuk, dan ke mana koneksi diarahkan. Pelajaran ini memetakan lingkungan lab, mencatat akun standar, lalu menunjukkan pemeriksaan awal yang menentukan apakah mesin siap dipakai.

## Peta jaringan lab

Topologi kelas Red Hat memakai tiga mesin utama di domain DNS `lab.example.com`. Semua aktivitas hands-on berpusat di `workstation`, dengan `servera` dan `serverb` sebagai sistem yang dikelola.

| Mesin | Alamat IP | Peran |
| --- | --- | --- |
| `bastion.lab.example.com` | 172.25.250.254 | Gateway yang menghubungkan jaringan privat mahasiswa ke server kelas. Harus selalu menyala. |
| `classroom.example.com` | 172.25.254.254 | Server yang menyimpan materi kelas. Harus selalu menyala. |
| `workstation.lab.example.com` | 172.25.250.9 | Workstation grafis tempat mahasiswa bekerja. |
| `servera.lab.example.com` | 172.25.250.10 | Server terkelola A. |
| `serverb.lab.example.com` | 172.25.250.11 | Server terkelola B. |

Fungsi utama `bastion` adalah router antara jaringan mahasiswa dan jaringan kelas. Bila `bastion` mati, mesin mahasiswa hanya bisa menjangkau sistem di jaringan privatnya sendiri. Dua server pendukung, `content.example.com` dan `materials.example.com`, menjadi sumber perangkat lunak dan bahan lab; cara memakainya dijelaskan di instruksi aktivitas yang bersangkutan. Aktivitas latihan itu sendiri dijalankan dari VM `workstation`.

Peta jaringan lab menghubungkan mesin mahasiswa ke server kelas lewat bastion:

```mermaid
flowchart LR
  Internet["Internet dan jaringan fasilitas"]
  Materi["classroom.example.com - server materi kelas"]
  Kelas["Jaringan kelas"]
  Bastion["bastion.lab.example.com - router 172.25.250.254"]
  Siswa["Jaringan mahasiswa 172.25.250.0/24"]
  Workstation["workstation.lab.example.com - 172.25.250.9"]
  ServerA["servera.lab.example.com - 172.25.250.10"]
  ServerB["serverb.lab.example.com - 172.25.250.11"]
  Internet <--> Materi
  Materi <--> Kelas
  Kelas <--> Bastion
  Bastion <--> Siswa
  Siswa <--> Workstation
  Siswa --> ServerA
  Siswa --> ServerB
```

Lab mandiri boleh memakai alamat berbeda, misalnya jaringan `192.0.2.0/24` dengan `workstation` di `192.0.2.10`, `servera` di `192.0.2.11`, `serverb` di `192.0.2.12`, dan gateway di `192.0.2.1`. Nama `example.com` dipakai sebagai domain dokumentasi, bukan host sungguhan di internet. Bila sumber daya terbatas, satu VM bernama `lab01.lab.example.com` juga cukup. Kuncinya adalah konsistensi: satu nama host, satu akun user biasa, dan satu snapshot awal.

## Identitas dan hak akses

Di kelas Red Hat, setiap mesin memakai akun standar `student` dengan password `student`, sedangkan password `root` adalah `redhat`. Di lab mandiri, ikuti password yang diberikan instruktur dan simpan di pengelola password, bukan di catatan biasa.

Untuk tugas administratif, tetap masuk sebagai user biasa lalu naikkan hak lewat `sudo`:

```bash
whoami
id
sudo id
```

```text
student
uid=1000(student) gid=1000(student) groups=1000(student),10(wheel)
uid=0(root) gid=0(root) groups=0(root) context=unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023
```

Keanggotaan grup `wheel` yang memberi hak `sudo`. Login langsung sebagai `root`, terutama lewat SSH, sebaiknya dihindari. Saat masuk ke `servera` atau `serverb`, Anda mungkin melihat pesan tentang pengaktifan `cockpit`. Pesan itu bisa diabaikan:

```text
[student@workstation ~]$ ssh student@serverb
Warning: Permanently added 'serverb,172.25.250.11' (ECDSA) to the list of known hosts.
Activate the web console with: systemctl enable --now cockpit.socket

[student@serverb ~]$
```

## Masuk ke mesin

Ada tiga jalur masuk: konsol grafis hypervisor, konsol teks, dan SSH. Keseharian administrator biasanya memakai SSH dari workstation:

```bash
ssh student@servera.lab.example.com
```

Pada koneksi pertama, SSH menampilkan fingerprint kunci host dan meminta konfirmasi. Periksa fingerprint lewat konsol mesin bila ragu, lalu ketik `yes`. Keluar dari sesi dengan `exit`, karena sesi SSH yang ditinggalkan terbuka sama saja dengan akses yang tidak terkunci.

## Kondisi awal yang perlu diverifikasi

Di setiap mesin yang akan dipakai, periksa identitas, alamat, waktu, versi sistem, repositori, dan layanan yang gagal:

```bash
hostnamectl status
ip -br address
timedatectl status
cat /etc/os-release
sudo dnf repolist
sudo systemctl --failed
```

Contoh keluaran (nilai dapat berbeda):

```text
Static hostname: servera.lab.example.com
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
Kernel: Linux 5.14.0-503.el9.x86_64

lo               UNKNOWN        127.0.0.1/8 ::1/128
enp1s0           UP             192.0.2.11/24 fe80::a00:27ff:fe4e:66a1/64

repos-id                            repo name
rhel-9-for-x86_64-baseos-rpms       Red Hat Enterprise Linux 9 for x86_64 - BaseOS (RPMs)
rhel-9-for-x86_64-appstream-rpms    Red Hat Enterprise Linux 9 for x86_64 - AppStream (RPMs)
 0 loaded units listed.
```

Bila `dnf repolist` kosong atau gagal, repositori belum terdaftar. Di RHEL 9, `subscription-manager register` bersama Simple Content Access mengatur akses repo. Di Rocky Linux atau AlmaLinux 9, repo sudah tersedia tanpa pendaftaran.

> [!TIP]
> Buat snapshot awal setiap VM sebelum mengubah nama host, repo, atau jaringan. Beri nama yang menggambarkan kondisinya, misalnya `lab01-awal`, dan tunggu proses snapshot selesai sebelum melanjutkan.

## Checklist

- [ ] Saya mengetahui peran `workstation`, `servera`, `serverb`, `bastion`, dan `classroom`.
- [ ] Saya mengetahui akun standar dan alamat IP mesin yang dipakai.
- [ ] Saya dapat masuk sebagai user biasa dan menjalankan `sudo`.
- [ ] Saya dapat terhubung lewat konsol hypervisor maupun SSH.
- [ ] Snapshot awal VM sudah dibuat dengan nama yang jelas.
- [ ] `dnf repolist`, `timedatectl`, dan `systemctl --failed` menunjukkan kondisi sehat.

Pelajaran terkait: [Red Hat System Administration I](/system-administration/000-red-hat-system-administration-i), [Mengerjakan Latihan Lab](/system-administration/002-mengerjakan-latihan-lab), dan [Mengakses Command Line](/system-administration/006-mengakses-command-line).
