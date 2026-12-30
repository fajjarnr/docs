# Least privilege dan keamanan jaringan

Sistem LFS yang baru boot berjalan dengan konfigurasi dasar. Keamanannya bergantung pada kebiasaan Anda: siapa yang boleh menjadi root, izin file sensitif, layanan apa yang berjalan, dan port apa yang terbuka. Bab ini merangkum langkah minimal yang berdampak besar.

## Akses root dan akun

LFS dasar menyediakan `su` dari Shadow, tetapi belum memasang `sudo`. Jika Anda membutuhkan `sudo`, pasang melalui BLFS dan konfigurasikan aturan yang ketat.

Prinsip umum:

- Batasi login langsung sebagai root. Gunakan akun biasa dan naik hak hanya saat diperlukan.
- Set root password yang kuat dan unik.
- Jika beberapa orang memakai sistem, buat akun terpisah, jangan berbagi akun root.
- Nonaktifkan atau hapus akun yang tidak dipakai.
- Periksa izin file identitas:

```bash
ls -l /etc/passwd /etc/group /etc/shadow
```

`/etc/shadow` harus dimiliki root dengan mode 600. `/etc/passwd` dan `/etc/group` biasanya 644. Jangan menyerahkan baca `/etc/shadow` ke grup atau user lain.

- Atur `umask 022` untuk user baru di `/etc/profile` atau shell startup. File baru tidak otomatis bisa ditulis user lain.
- Periksa akun sistem yang dibuat Udev dan paket lain. Jangan memberinya shell login jika tidak perlu.

## Audit bit setuid dan setgid

File dengan bit setuid atau setgid berjalan dengan hak pemilik atau grupnya. Ini fitur sah untuk `su`, `passwd`, `mount`, dan beberapa program lain, tetapi juga target menarik bagi penyerang.

Cari semua file setuid dan setgid:

```bash
find / -xdev \( -perm -4000 -o -perm -2000 \) -type f -ls
```

Tinjau daftarnya. Setiap entri harus punya alasan jelas. Jangan mencabut bit setuid sembarangan: `su` dan `passwd` membutuhkannya untuk berfungsi. Jika menemukan file mencurigakan, selidiki asal dan integritasnya.

## Layanan yang berjalan

Semakin sedikit layanan berjalan, semakin kecil permukaan serangan. Periksa proses dan port:

```bash
ps aux
ss -tulpn
```

`ss -tulpn` menampilkan soket TCP dan UDP yang mendengarkan beserta proses pemiliknya. Matikan layanan yang tidak diperlukan.

Pada SysVinit LFS, layanan diaktifkan lewat symlink `S` di `/etc/rc.d/rc?.d`. Periksa isinya:

```bash
ls -l /etc/rc.d/rc3.d
```

Hapus symlink `S` untuk layanan yang tidak ingin dijalankan pada runlevel tersebut. Jangan menghapus skrip aslinya di `/etc/rc.d/init.d` kecuali yakin tidak dipakai.

## SSH dan akses jarak jauh

LFS dasar tidak menyertakan SSH server. Jika Anda memasang OpenSSH melalui BLFS:

- Gunakan autentikasi kunci publik dan nonaktifkan password setelah kunci teruji.
- Batasi user yang boleh login SSH.
- Pertimbangkan `PermitRootLogin no`.
- Batasi port atau alamat sumber dengan firewall.
- Periksa log SSH secara berkala.

Jangan mengubah konfigurasi SSH dari sesi jarak jauh tanpa cara pemulihan. Kesalahan konfigurasi bisa mengunci Anda di luar sistem.

## Dasar jaringan dan firewall

Sebelum mengubah aturan firewall, pahami dulu kondisi jaringan:

```bash
ip addr show
ip route show
cat /etc/resolv.conf
ss -tulpn
```

Firewall bisa memakai `nftables` atau `iptables`, tetapi keduanya berisiko mengunci akses jarak jauh. Jika sistem diakses lewat SSH:

1. Siapkan akses konsol atau jalur pemulihan.
2. Izinkan koneksi SSH yang sedang dipakai sebelum memasang kebijakan default deny.
3. Uji aturan dalam mode sementara atau dengan jadwal reset otomatis.
4. Setelah yakin, simpan aturan agar bertahan setelah reboot.

Untuk mesin tunggal, langkah paling efektif sering kali bukan firewall rumit, melainkan menutup layanan yang tidak dipakai dan hanya membuka port yang benar-benar dibutuhkan.

Pahami juga konsep dasar subnet, prefix, routing, DNS, TCP, dan UDP. Kemampuan membaca `ip route`, `ss`, dan log koneksi membantu mendiagnosis masalah dan mengenali aktivitas mencurigakan.

## Ringkasan

Least privilege mencakup akun, izin file, bit setuid, dan layanan yang berjalan. Audit `ss -tulpn` dan file setuid secara berkala. Firewall membantu, tetapi siapkan akses pemulihan sebelum menerapkannya. Keamanan adalah kebiasaan berkelanjutan, bukan satu langkah konfigurasi.

Daftar periksa singkat:

- [ ] Password root kuat dan hanya akun berwenang yang bisa naik ke root.
- [ ] `/etc/shadow` bermode 600 milik root.
- [ ] Daftar file setuid/setgid sudah ditinjau.
- [ ] `ss -tulpn` menunjukkan hanya layanan yang dibutuhkan.
- [ ] Jika SSH dipakai, autentikasi kunci aktif dan akses root dibatasi.
- [ ] Ada akses pemulihan sebelum mengubah aturan firewall.
