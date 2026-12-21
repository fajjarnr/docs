# Ringkasan

Bab ini membahas dua lapis pengamanan layanan jaringan di RHEL 9. Keduanya bekerja pada titik berbeda: firewalld mengatur boleh tidaknya paket mencapai sebuah port, sedangkan SELinux mengatur boleh tidaknya proses layanan mengikat port itu.

Kerangka `netfilter` di kernel memungkinkan modul kernel memeriksa setiap paket yang lewat, baik yang masuk, keluar, maupun diteruskan. Di atasnya, `nftables` menjadi inti firewall sistem dan menggantikan `iptables`. Firewalld memakai nftables sebagai backend dan menyederhanakan pengelolaan dengan membagi traffic ke dalam zone. Setiap zone memiliki daftar port dan service sendiri. Zone `public` ditetapkan sebagai default, dan service bawaan dapat dilihat dengan `firewall-cmd --get-services`.

Keadaan sebenarnya selalu diperiksa lebih dulu dengan `firewall-cmd --get-active-zones` dan `--list-all`. Aturan runtime hilang saat reload atau reboot. Simpan perubahan memakai `--permanent` lalu `--reload`, atau salin seluruh konfigurasi runtime yang sudah teruji dengan `--runtime-to-permanent`. Perlu diingat bahwa `--reload` membuang aturan runtime yang belum disimpan.

Service seperti `http`, `nfs`, dan `ssh` membuka port yang sudah didefinisikan. Port nonstandar dibuka dengan `--add-port`. Rich rule membatasi akses ke sumber tertentu. Saat membatasi SSH, pasang rich rule permanen lebih dulu, reload, uji dari subnet yang benar, baru hapus service `ssh` dari zone. Urutan sebaliknya dapat menutup akses SSH sepenuhnya. Siapkan akses konsol dan sesi SSH kedua sebelum mengubah aturan seperti ini.

SELinux mengikat domain layanan ke tipe port. Misalnya, `22/TCP` dilabeli `ssh_port_t`. Saat proses ingin mendengarkan pada sebuah port, SELinux memeriksa apakah label port tersebut diizinkan untuk ikatan oleh domain proses. Untuk port nonstandar, gunakan `semanage port`: `-a` menambah label port baru, `-m` mengubah label port yang sudah ada, dan `-d` menghapus label yang ditambahkan pengguna. Contoh yang umum adalah memindahkan 8080 dari `http_cache_port_t` ke `http_port_t`. Verifikasi dengan `ss -Ztlnp` dan `ausearch -m avc -ts recent`.

## Checklist

- [ ] Zone, service, port, dan rich rule diperiksa dengan `--list-all`.
- [ ] Perubahan firewall disimpan permanen dan diuji setelah reload.
- [ ] Urutan rich rule lalu `--remove-service=ssh` diikuti, dengan akses konsol tersedia.
- [ ] Label port diubah dengan `semanage port` dan diverifikasi lewat `ss -Ztlnp`.
- [ ] Label port dan aturan firewall sementara sudah dikembalikan setelah pengujian.

Pelajaran terkait: [Mengelola Firewall Server](/system-administration/205-mengelola-firewall-server), [Mengontrol Label Port SELinux](/system-administration/207-mengontrol-label-port-selinux), dan [Lab: Mengelola Keamanan Jaringan](/system-administration/209-lab-mengelola-keamanan-jaringan).
