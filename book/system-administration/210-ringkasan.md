# Ringkasan

Bab ini membahas dua lapis pengamanan layanan jaringan di RHEL 9: firewalld dan SELinux. firewalld mengelompokkan aturan ke dalam zone, dengan `public` sebagai zone default yang menolak koneksi masuk kecuali yang diizinkan. Periksa kondisi dengan `firewall-cmd --get-active-zones` dan `--list-all`. Aturan runtime hilang saat reload atau reboot; simpan perubahan memakai `--permanent` lalu `--reload`, atau salin seluruh konfigurasi runtime dengan `--runtime-to-permanent`.

Service seperti `http`, `nfs`, dan `ssh` membuka port yang sudah didefinisikan. Port nonstandar dibuka dengan `--add-port`. Rich rule membatasi akses ke sumber tertentu. Saat membatasi SSH, pasang rich rule permanen lebih dulu, reload, uji dari subnet yang benar, baru hapus service `ssh` dari zone; urutan sebaliknya dapat menutup akses SSH sepenuhnya.

SELinux mengikat domain layanan ke tipe port. Port nonstandar harus dilabeli dengan `semanage port`: gunakan `-a` untuk port yang belum terdaftar dan `-m` untuk mengubah label yang sudah ada, misalnya 8080 dari `http_cache_port_t` ke `http_port_t`. Verifikasi dengan `ss -Ztlnp` dan `ausearch -m avc -ts recent`.

## Checklist

- [ ] Zone, service, port, dan rich rule diperiksa dengan `--list-all`.
- [ ] Perubahan firewall disimpan permanen dan diuji setelah reload.
- [ ] Urutan rich rule lalu `--remove-service=ssh` diikuti, dengan akses konsol tersedia.
- [ ] Label port diubah dengan `semanage port` dan diverifikasi lewat `ss -Ztlnp`.
- [ ] Label port dan aturan firewall sementara sudah dikembalikan setelah pengujian.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Lab: Mengelola Keamanan Jaringan](/system-administration/209-lab-mengelola-keamanan-jaringan).
