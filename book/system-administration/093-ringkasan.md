# Ringkasan

Bab ini membahas pengelolaan jaringan di RHEL 9 dengan NetworkManager. Konfigurasi jaringan dipisahkan antara perangkat fisik dan profil koneksi. `nmcli` dipakai untuk melihat perangkat, membuat profil statis atau DHCP, mengubah alamat, gateway, DNS, dan rute, lalu mengaktifkan profil dengan `connection up`.

Validasi dilakukan berlapis: link dan profil, alamat dan rute, resolusi nama, port yang mendengarkan, lalu aplikasi. Perintah kuncinya adalah `ip -br addr`, `ip route`, `getent hosts`, `dig`, `sudo ss -tulpn`, dan `curl`. Jangan mematikan firewall hanya untuk menguji konektivitas.

Profil NetworkManager disimpan sebagai file keyfile di `/etc/NetworkManager/system-connections/` dengan izin `600` milik root. Setelah menyunting keyfile secara manual dengan `sudo tee`, jalankan `sudo nmcli connection reload`, verifikasi dengan `nmcli -f TYPE,FILENAME,NAME connection`, lalu aktifkan ulang profil bila perlu. Hostname diatur dengan `hostnamectl set-hostname`, resolusi lokal lewat `/etc/hosts`, dan server DNS lewat profil NetworkManager.

## Checklist

- [ ] Anda dapat membuat dan mengubah profil dengan `nmcli`.
- [ ] Anda dapat memvalidasi alamat, rute, DNS, port, dan aplikasi secara berurutan.
- [ ] Anda dapat menyunting keyfile, memperbaiki izinnya, dan menjalankan `nmcli connection reload`.
- [ ] Anda dapat mengatur hostname dan DNS serta memverifikasinya dengan `getent`.
- [ ] Anda selalu menyiapkan akses konsol saat mengubah koneksi yang dipakai SSH.

Pelajaran terkait: [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan), [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), dan [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan).
