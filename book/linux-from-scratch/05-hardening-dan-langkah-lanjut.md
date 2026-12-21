# Hardening dan langkah lanjut

Sistem LFS yang berhasil boot adalah titik awal, bukan akhir. Karena Anda membangun semuanya sendiri, keamanan sistem bergantung pada kebiasaan setelah build: mengikuti advisory, memperbarui komponen, menerapkan hak akses minimal, dan memahami jaringan. Bab ini membahas dasar hardening yang praktis, lalu arah belajar berikutnya.

## Mengikuti advisory keamanan

Setiap komponen di sistem memiliki kode C dan C++ yang bisa mengandung kerentanan. Sumber informasi yang berguna antara lain:

- Daftar pengumuman proyek resmi, misalnya situs rilis GNU, kernel.org, dan proyek masing-masing library.
- Daftar koordinasi seperti `oss-security` dan basis data CVE.
- Advisory distribusi lain sebagai referensi silang. Anda tidak harus memakai paket mereka, tetapi catatan versi terdampak dan perbaikannya membantu memahami dampak.

Buat kebiasaan memeriksa komponen inti secara berkala: kernel, glibc, OpenSSL jika dipakai, serta layanan jaringan yang terbuka. Catat versi yang terpasang agar bisa mencocokkan dengan advisory. Tanpa inventaris versi, laporan kerentanan tidak bisa ditindaklanjuti.

Jangan menyalin patch secara buta dari internet. Untuk patch resmi, verifikasi sumber dan checksum. Jika patch belum tersedia, mitigasi sementara harus dipahami risikonya.

## Memperbarui dengan aman

Pembaruan di LFS bersifat manual. Alur umum:

```bash
cd "$LFS/sources"
# unduh arsip baru dari lokasi resmi
sha256sum -c <arsip-baru>.sha256
# ekstrak ke direktori bersih, konfigurasi, build, uji, lalu install
```

Sebelum memperbarui paket inti seperti glibc, GCC, atau kernel:

- Snapshot VM atau backup sistem.
- Catat versi lama.
- Uji boot di lingkungan terpisah bila tersedia.
- Siapkan cara masuk darurat, misalnya media rescue atau kernel lama di menu bootloader.

Untuk layanan yang berjalan di jaringan, setelah pembaruan restart proses yang terdampak dan verifikasi dengan `ss -tulpn` bahwa port yang diharapkan terbuka. Jika ada biner yang tertaut ke library yang diperbarui, jalankan `ldconfig` dan uji program utama.

## Least privilege

Prinsip hak akses minimal berarti setiap proses dan pengguna hanya memiliki izin yang benar-benar dibutuhkan. Beberapa langkah dasar:

- **Login root.** Batasi login root langsung. Gunakan pengguna biasa dengan `su` atau `sudo`, dan pastikan hanya akun yang berwenang bisa naik ke root.
- **Password.** Simpan hash password di `/etc/shadow` dengan izin ketat. Periksa:

```bash
ls -l /etc/shadow /etc/passwd /etc/group
# /etc/shadow seharusnya 600 milik root
```

- **Umask.** Default `umask 022` membuat file baru tidak bisa ditulis pengguna lain. Sesuaikan di `/etc/profile` bila diperlukan.
- **Akun tidak perlu.** Hapus atau nonaktifkan akun sistem yang tidak dipakai.
- **Layanan.** Jalankan layanan sebagai pengguna khusus yang tidak memiliki shell login bila memungkinkan, bukan root.
- **SSH.** Jika mengaktifkan SSH, matikan autentikasi password setelah kunci teruji, dan batasi akses root.

Untuk sistem yang baru menyala, periksa file dengan izin mencurigakan:

```bash
find / -xdev \( -perm -4000 -o -perm -2000 \) -type f -ls
```

Perintah di atas menampilkan file dengan setuid atau setgid. Tinjau daftarnya: setiap entri harus punya alasan jelas. Jangan mencabut bit setuid pada biner yang membutuhkannya tanpa memahami akibatnya, misalnya tools login atau `su`.

## Dasar jaringan dan firewall

Sistem yang terhubung ke jaringan harus tahu persis port apa yang terbuka. Tools dasar:

```bash
ip addr show
ip route show
ss -tulpn
```

`ss -tulpn` daftar soket yang mendengarkan. Matikan layanan yang tidak diperlukan. Aturan firewall bisa memakai `nftables` atau `iptables`; keduanya memengaruhi akses jaringan dan bisa membuat Anda terkunci jika dijalankan dari jarak jauh.

```bash
# PERINGATAN: aturan firewall dapat memutus akses. Siapkan akses konsol.
# Contoh ilustratif dengan nftables, sesuaikan antarmuka dan kebijakan.
nft list ruleset
```

Sebelum mengaktifkan firewall, pastikan Anda punya akses konsol atau cara memulihkan aturan. Uji terlebih dahulu dengan kebijakan yang tidak memblokir sesi administrasi. Untuk mesin tunggal, pendekatan paling sederhana sering kali adalah menutup layanan yang tidak dipakai dan hanya membuka port yang dibutuhkan.

Selain firewall, pahami konsep dasar: subnet dan routing, DNS, TCP/UDP, serta cara membaca log koneksi. Ini penting ketika sistem LFS nanti dijadikan server atau router latihan.

## Langkah lanjut setelah LFS

Setelah sistem dasar berjalan, banyak arah pengembangan yang masuk akal:

- **Beyond Linux From Scratch (BLFS).** Melanjutkan LFS untuk memasang aplikasi dan layanan seperti SSH, web server, desktop, dan tools pengembangan. BLFS adalah sumber terbaik untuk memilih urutan dependensi tambahan.
- **Menyesuaikan kernel.** Pelajari opsi kernel, modul, dan cara membaca log `dmesg`. Memahami kernel membantu debugging perangkat keras dan container.
- **Init dan manajemen layanan.** Pelajari lebih dalam init yang Anda pilih, termasuk cara menulis unit atau skrip layanan.
- **Manajemen paket dan build reproducible.** Beberapa pengguna LFS tertarik pada konsep Nix atau build terisolasi yang membuat hasil dapat diulang. Ini bagus untuk memahami batas pendekatan manual.
- **Container dan sistem minimal.** Sistem LFS yang kecil cocok untuk mempelajari struktur container, rootfs minimal, dan isolasi namespace.
- **Sistem tertanam.** Jika tertarik perangkat keras terbatas, pelajari cross-compile dan bootloader untuk board seperti yang dibahas di LFS Embedded, dengan catatan buku terpisah.
- **Keamanan lebih lanjut.** Pelajari SELinux atau AppArmor, audit sistem, dan manajemen patch yang lebih terstruktur jika sistem dipakai di lingkungan nyata.

Pilih satu jalur dan selesaikan sampai sistem bisa dipakai, daripada mencoba semuanya sekaligus. Dokumentasikan setiap perubahan, karena pengetahuan tentang sistem Anda sendiri adalah aset terbesar.

## Ringkasan

Hardening adalah proses berkelanjutan: ikuti advisory, perbarui dengan backup, terapkan hak akses minimal, dan tutup jaringan yang tidak perlu. Setelah LFS selesai, lanjutkan ke BLFS atau topik yang paling relevan dengan tujuan Anda.

Daftar periksa singkat:

- [ ] Inventaris versi paket tersimpan dan advisory dipantau.
- [ ] Backup tersedia sebelum update besar.
- [ ] Hanya akun dan layanan yang diperlukan yang aktif.
- [ ] Port terbuka sudah ditinjau dengan `ss -tulpn`.
- [ ] Ada akses pemulihan sebelum mengubah aturan firewall.
