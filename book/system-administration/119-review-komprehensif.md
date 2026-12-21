# Review Komprehensif

Bab ini menutup bagian pertama kursus dengan lima lab praktis yang menggabungkan filesystem, user dan grup, permission, proses, layanan, SSH, jaringan, paket, serta storage. Tujuannya bukan mengulang hafalan perintah, melainkan membuktikan bahwa Anda dapat memilih alat yang tepat dan memverifikasi hasil dari sisi lain.

## Cara memakai review ini

Setiap lab memiliki sasaran, langkah, dan kriteria verifikasi sendiri. Ambil snapshot VM RHEL 9 sebelum mulai, kerjakan lab berurutan dari [Lab: Mengelola File dari Command Line](/system-administration/120-lab-mengelola-file-dari-command-line) sampai [Lab: Mount Filesystem dan Mencari File](/system-administration/124-lab-mount-filesystem-dan-mencari-file), lalu bandingkan hasil dengan kriteria sebelum membuka petunjuk.

Jangan mengerjakan lab yang mengubah firewall, layanan, atau `/etc/fstab` di server produksi. Siapkan akses konsol VM sebagai cadangan bila konfigurasi jaringan atau SSH memutus sesi Anda. Untuk setiap lab, catat perintah yang dipakai dan perubahan yang dibuat agar pemulihan mudah dilakukan.

## Peta kemampuan yang diuji

Sebelum praktik, pastikan setiap kelompok materi berikut sudah terasa akrab. Urutannya mengikuti perjalanan kursus, bukan daftar perintah yang harus dihafal.

- Awal dan command line. Jelaskan open source, Linux, distribusi, dan RHEL beserta tujuannya. Login ke sistem, jalankan perintah sederhana dari shell, buka terminal di lingkungan GNOME, dan hemat ketikan dengan pintasan Bash.
- File dan teks. Pahami hierarki filesystem serta tujuan direktori utamanya, bedakan path absolut dan relatif, gunakan `cd` dan `ls`, lalu buat, salin, pindahkan, dan hapus berkas. Buat hard link serta symlink, pakai pola ekspansi shell untuk banyak berkas, baca halaman manual, arahkan output dan error ke berkas, sambungkan perintah dengan pipe, sunting teks dengan `vim`, serta atur variabel shell dan skrip startup.
- User, permission, dan proses. Jelaskan peran user dan grup, beralih ke superuser, beri akses `sudo`, kelola akun dan grup lokal, terapkan kebijakan kata sandi serta penguncian akun. Bacalah izin `ls -l`, ubah izin dan kepemilikan, pahami izin default dan bit khusus, termasuk setgid untuk direktori bersama. Periksa status dan pemakaian sumber daya proses, kelola job control, kirim sinyal atau hentikan proses, kenali daemon, dan tentukan beban sistem dari load average.
- Layanan, SSH, dan jaringan. Kenali unit systemd yang dijalankan sebagai service maupun socket, kendalikan dengan `systemctl`, login lewat `ssh`, siapkan autentikasi kunci, dan nonaktifkan login `root` langsung serta autentikasi kata sandi. Pahami alamat dan routing, periksa konfigurasi dengan perintah jaringan, ubah pengaturan lewat `nmcli` atau berkas konfigurasi, lalu atur hostname statis dan resolusi nama.
- Paket, storage, dan dukungan. Daftarkan sistem dan entitlement, jelaskan paket RPM, periksa paket dengan RPM dan DNF, cari serta perbarui paket, aktifkan atau nonaktifkan repo. Petakan direktori ke perangkat blok, pasang dan lepas filesystem, cari berkas dengan `find` dan `locate`. Aktifkan Web Console, gunakan sumber daya Portal Pelanggan, dan pakai Insights untuk menemukan serta memastikan perbaikan masalah.

## Memeriksa kesiapan sistem

Sebelum lab pertama, pastikan identitas host, jaringan, ruang disk, layanan inti, dan mode SELinux sesuai lingkungan lab:

```bash
hostnamectl --static
ip -br addr
df -hT /
sudo systemctl is-active firewalld sshd
getenforce
```

Contoh keluaran (nilai dapat berbeda):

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

Jika `sshd` tidak aktif atau Anda tidak dapat login sebagai pengguna biasa dengan `sudo`, perbaiki dulu sebelum lanjut. Lima lab berikut menguji lima area berbeda.

## Materi yang diuji

- [Lab: Mengelola File dari Command Line](/system-administration/120-lab-mengelola-file-dari-command-line) menguji pembuatan dan penyalinan berkas, hard link serta symlink, `grep`, dan laporan berbasis teks.
- [Lab: User, Grup, Permission, dan Proses](/system-administration/121-lab-user-grup-permission-dan-proses) menguji `useradd`, `groupadd`, `chage`, setgid, sticky bit, ACL, `ps`, `renice`, dan sinyal proses.
- [Lab: Mengonfigurasi dan Mengelola Server](/system-administration/122-lab-mengonfigurasi-dan-mengelola-server) menguji `systemctl`, layanan web, `firewall-cmd`, konfigurasi `sshd`, dan verifikasi log.
- [Lab: Mengelola Jaringan](/system-administration/123-lab-mengelola-jaringan) menguji profil NetworkManager dengan `nmcli`, alamat statis, rute, DNS, hostname, dan `/etc/hosts`.
- [Lab: Mount Filesystem dan Mencari File](/system-administration/124-lab-mount-filesystem-dan-mencari-file) menguji partisi, XFS, `/etc/fstab`, `mount -a`, dan pencarian dengan `find` berdasarkan nama, izin, serta ukuran.

## Pola diagnosis yang perlu dikuasai

Saat verifikasi gagal, periksa lapisan dari bawah ke atas. Untuk berkas dan izin, gunakan `ls -ld`, `id`, dan `getfacl`. Untuk proses dan layanan, gunakan `ps`, `systemctl status`, dan `journalctl -u`. Untuk jaringan dan firewall, gunakan `ip addr`, `ip route`, `ss -tlnp`, `firewall-cmd --list-all`, dan `nmcli connection show`. Untuk storage, gunakan `lsblk -f`, `blkid`, `findmnt`, dan `mount -a`.

> [!TIP]
> Uji akses dari akun lain dengan `sudo -u <user>`, bukan hanya dari akun Anda sendiri. Banyak kesalahan izin baru terlihat saat pengguna yang benar-benar terdampak mencoba perintahnya.

## Kesalahan yang sering muncul

Anggota grup baru dari `usermod -aG` belum aktif di sesi lama, sehingga uji izin harus memakai login baru atau `newgrp`. Aturan `firewall-cmd` tanpa `--permanent` hilang setelah reload, sedangkan aturan permanen belum berlaku sebelum `--reload`. Entri `/etc/fstab` yang salah dapat membuat sistem gagal boot, jadi selalu uji dengan `sudo mount -a` sebelum reboot. Terakhir, jangan menonaktifkan `sshd` atau menutup port 22 saat sesi Anda bergantung pada SSH.

## Checklist

- [ ] Saya sudah mengambil snapshot VM dan memiliki akses konsol cadangan.
- [ ] Saya dapat membuat user, grup, dan direktori bersama lalu membuktikan izinnya dari dua akun berbeda.
- [ ] Saya dapat mengaktifkan layanan, membuka firewall secara permanen, dan memverifikasi port yang mendengarkan.
- [ ] Saya dapat membuat profil jaringan statis dan memeriksa alamat, rute, serta resolusi nama.
- [ ] Saya dapat memasang filesystem permanen dengan UUID dan mengujinya memakai `mount -a`.

Pelajaran terkait: [Lab: Mengelola File dari Command Line](/system-administration/120-lab-mengelola-file-dari-command-line), [Lab: Mengonfigurasi dan Mengelola Server](/system-administration/122-lab-mengonfigurasi-dan-mengelola-server), dan [Lab: Mount Filesystem dan Mencari File](/system-administration/124-lab-mount-filesystem-dan-mencari-file).
