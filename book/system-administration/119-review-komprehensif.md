# Review Komprehensif

Bab ini menutup bagian pertama kursus dengan lima lab praktis yang menggabungkan materi filesystem, user dan grup, permission, proses, service, SSH, jaringan, paket, serta storage. Tujuannya bukan mengulang hafalan perintah, melainkan membuktikan bahwa Anda dapat memilih alat yang tepat dan memverifikasi hasil dari sisi lain.

## Cara memakai review ini

Setiap lab memiliki skenario, langkah, dan kriteria verifikasi sendiri. Ambil snapshot VM RHEL 9 sebelum mulai, kerjakan lab berurutan dari [Lab: Mengelola File dari Command Line](/system-administration/120-lab-mengelola-file-dari-command-line) sampai [Lab: Mount Filesystem dan Mencari File](/system-administration/124-lab-mount-filesystem-dan-mencari-file), lalu bandingkan hasil dengan kriteria sebelum membuka petunjuk.

Jangan mengerjakan lab yang mengubah firewall, layanan, atau `/etc/fstab` di server produksi. Siapkan akses konsol VM sebagai cadangan jika konfigurasi jaringan atau SSH membuat sesi Anda terputus. Untuk setiap lab, catat perintah yang dipakai dan perubahan yang dibuat agar pemulihan mudah dilakukan.

## Memeriksa kesiapan sistem

Sebelum lab pertama, pastikan identitas host, jaringan, ruang disk, layanan inti, dan mode SELinux sesuai lingkungan lab:

```bash
hostnamectl --static
ip -br addr
df -hT /
sudo systemctl is-active firewalld sshd
getenforce
```

Contoh output (nilai dapat berbeda):

```text
$ hostnamectl --static
workstation.lab.example.com
$ ip -br addr
lo               UNKNOWN        127.0.0.1/8 ::1/128
enp1s0           UP             192.0.2.10/24 fe80::5054:ff:fe12:3456/64
$ df -hT /
Filesystem             Type  Size  Used Avail Use% Mounted on
/dev/mapper/rhel-root  xfs    20G  4.2G   16G  21% /
$ getenforce
Enforcing
```

Jika `sshd` tidak aktif atau Anda tidak dapat login sebagai user biasa dengan `sudo`, perbaiki dulu sebelum lanjut. Lima lab berikut menguji lima area berbeda.

## Materi yang diuji

- [Lab: Mengelola File dari Command Line](/system-administration/120-lab-mengelola-file-dari-command-line) menguji `mkdir`, `cp`, `mv`, link, pencarian, `grep`, dan laporan berbasis teks.
- [Lab: User, Grup, Permission, dan Proses](/system-administration/121-lab-user-grup-permission-dan-proses) menguji `useradd`, `groupadd`, setgid, ACL, `ps`, `renice`, dan sinyal proses.
- [Lab: Mengonfigurasi dan Mengelola Server](/system-administration/122-lab-mengonfigurasi-dan-mengelola-server) menguji `systemctl`, `httpd`, `firewall-cmd`, konfigurasi `sshd`, dan verifikasi log.
- [Lab: Mengelola Jaringan](/system-administration/123-lab-mengelola-jaringan) menguji profil NetworkManager dengan `nmcli`, alamat statis, rute, DNS, dan `/etc/hosts`.
- [Lab: Mount Filesystem dan Mencari File](/system-administration/124-lab-mount-filesystem-dan-mencari-file) menguji partisi, XFS, `/etc/fstab`, `mount -a`, dan pencarian dengan `find`.

## Pola diagnosis yang perlu dikuasai

Saat verifikasi gagal, periksa lapisan dari bawah ke atas. Untuk file dan izin, gunakan `ls -ld`, `id`, dan `getfacl`. Untuk proses dan service, gunakan `ps`, `systemctl status`, dan `journalctl -u`. Untuk jaringan dan firewall, gunakan `ip addr`, `ip route`, `ss -tlnp`, `firewall-cmd --list-all`, dan `nmcli connection show`. Untuk storage, gunakan `lsblk -f`, `blkid`, `findmnt`, dan `mount -a`.

> [!TIP]
> Uji akses dari akun lain dengan `sudo -u <user>`, bukan hanya dari akun Anda sendiri. Banyak kesalahan permission baru terlihat saat user yang benar-benar terdampak mencoba perintahnya.

## Kesalahan yang sering muncul

Anggota grup baru dari `usermod -aG` belum aktif di sesi lama, sehingga uji izin harus memakai login baru atau `newgrp`. Aturan `firewall-cmd` tanpa `--permanent` hilang setelah reload, sedangkan aturan permanen belum berlaku sebelum `--reload`. Entri `/etc/fstab` yang salah dapat membuat sistem gagal boot, jadi selalu uji dengan `sudo mount -a` sebelum reboot. Terakhir, jangan menonaktifkan `sshd` atau menutup port 22 saat sesi Anda bergantung pada SSH.

## Checklist

- [ ] Saya sudah mengambil snapshot VM dan memiliki akses konsol cadangan.
- [ ] Saya dapat membuat user, grup, dan direktori bersama lalu membuktikan izinnya dari dua akun berbeda.
- [ ] Saya dapat mengaktifkan service, membuka firewall secara permanen, dan memverifikasi port yang mendengarkan.
- [ ] Saya dapat membuat profil jaringan statis dan memeriksa alamat, rute, serta resolusi nama.
- [ ] Saya dapat memasang filesystem permanen dengan UUID dan mengujinya memakai `mount -a`.

Pelajaran terkait: [Lab: Mengelola File dari Command Line](/system-administration/120-lab-mengelola-file-dari-command-line), [Lab: Mengonfigurasi dan Mengelola Server](/system-administration/122-lab-mengonfigurasi-dan-mengelola-server), dan [Lab: Mount Filesystem dan Mencari File](/system-administration/124-lab-mount-filesystem-dan-mencari-file).
