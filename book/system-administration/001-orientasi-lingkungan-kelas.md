# Orientasi Lingkungan Kelas

Sebelum menjalankan perintah administrasi, Anda perlu mengenali mesin tempat latihan berjalan. Pelajaran ini menjelaskan topologi lab kelas, akun yang dipakai, cara menghubungkan diri, dan pemeriksaan awal yang memastikan sistem siap dipakai.

## Mesin dan peran dalam lab

Lingkungan kelas di kursus ini memakai tiga mesin virtual utama di jaringan `192.0.2.0/24`:

- `workstation.lab.example.com` (`192.0.2.10`): mesin kerja dengan GNOME desktop, tempat Anda membuka terminal dan menjalankan sesi SSH.
- `servera.lab.example.com` (`192.0.2.11`): server tanpa desktop untuk latihan administrasi.
- `serverb.lab.example.com` (`192.0.2.12`): server kedua untuk latihan multi-sistem, seperti penyajian file atau layanan jaringan.
- Gateway lab: `192.0.2.1`. Nama `example.com` hanya dipakai sebagai domain dokumentasi, bukan host sungguhan di internet.

Anda boleh memakai satu VM saja jika sumber daya terbatas, misalnya VM dengan nama `lab01.lab.example.com`. Kuncinya adalah konsistensi: satu nama host, satu akun user biasa, dan snapshot awal yang sudah dibuat.

## Akun dan hak akses

Di lingkungan kelas, Anda login sebagai user biasa bernama `student` dengan password yang diberikan instruktur. Untuk tugas administratif, gunakan `sudo`:

```bash
whoami
id
sudo id
```

Contoh output (nilai dapat berbeda):

```text
student
uid=1000(student) gid=1000(student) groups=1000(student),10(wheel)
uid=0(root) gid=0(root) groups=0(root) context=unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023
```

Keanggotaan grup `wheel` membuat Anda dapat memakai `sudo`. Hindari login langsung sebagai `root`, terutama melalui SSH. Jika suatu lab meminta akun khusus, ikuti petunjuk lab tersebut dan catat password sementara di pengelola password, bukan di file catatan.

## Menghubungkan diri ke mesin

Akses tersedia lewat konsol grafis hypervisor, konsol teks, atau SSH. Sesi SSH dari workstation ke server adalah cara kerja sehari-hari:

```bash
ssh student@servera.lab.example.com
```

Saat pertama kali terhubung, SSH menampilkan fingerprint host dan meminta konfirmasi. Periksa fingerprint melalui konsol mesin jika ragu, lalu ketik `yes`. Setelah login, keluar dengan `exit`. Sesi SSH yang ditinggalkan terbuka adalah akses yang tidak terkunci.

## Memeriksa kondisi awal sistem

Di setiap mesin yang akan dipakai, periksa identitas dan kesiapan sistem. Di sisi server, pastikan alamat IP, versi OS, waktu, dan repositori sesuai harapan:

```bash
hostnamectl status
ip -br address
timedatectl status
cat /etc/os-release
sudo dnf repolist
sudo systemctl --failed
```

Contoh output (nilai dapat berbeda):

```text
Static hostname: servera.lab.example.com
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
Kernel: Linux 5.14.0-503.el9.x86_64

lo               UNKNOWN        127.0.0.1/8 ::1/128
enp1s0           UP             192.0.2.11/24 fe80::a00:27ff:fe4e:66a1/64

repos-id                    repo name
rhel-9-for-x86_64-baseos-rpms   Red Hat Enterprise Linux 9 for x86_64 - BaseOS (RPMs)
rhel-9-for-x86_64-appstream-rpms   Red Hat Enterprise Linux 9 for x86_64 - AppStream (RPMs)
 0 loaded units listed.
```

Jika `dnf repolist` kosong atau gagal, repositori belum terdaftar. Di RHEL 9, `subscription-manager register` dan SCA menangani akses repositori. Di Rocky Linux atau AlmaLinux 9, repositori sudah tersedia tanpa pendaftaran.

> [!TIP]
> Buat snapshot awal setiap VM sebelum mengubah nama host, repositori, atau konfigurasi jaringan. Beri nama yang menjelaskan kondisinya, misalnya `lab01-awal`, dan pastikan proses snapshot selesai sebelum lanjut.

## Checklist

- [ ] Anda mengetahui nama host dan alamat IP mesin yang dipakai.
- [ ] Anda dapat login sebagai user biasa dan menjalankan `sudo`.
- [ ] Anda dapat terhubung lewat konsol hypervisor maupun SSH.
- [ ] Snapshot awal VM dibuat dengan nama yang jelas.
- [ ] `dnf repolist`, `timedatectl`, dan `systemctl --failed` menunjukkan kondisi sehat.

Pelajaran terkait: [Red Hat System Administration I](/system-administration/000-red-hat-system-administration-i), [Mengerjakan Latihan Lab](/system-administration/002-mengerjakan-latihan-lab), dan [Mengakses Command Line](/system-administration/006-mengakses-command-line).
