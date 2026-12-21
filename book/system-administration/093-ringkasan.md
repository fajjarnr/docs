# Ringkasan

Bab ini membahas pengelolaan jaringan di RHEL 9. Model TCP/IP menyederhanakan komunikasi menjadi empat lapis yang menjelaskan bagaimana paket dikirim dari satu mesin ke mesin lain. IPv4 adalah protokol utama di internet dewasa ini, IPv6 dirancang sebagai penggantinya kelak, dan RHEL berjalan dalam mode dual-stack secara default memakai keduanya secara paralel. Tabel rute menentukan antarmuka yang tepat untuk mengirim paket ke jaringan tertentu.

Daemon NetworkManager memantau dan mengelola konfigurasi jaringan, sedangkan `nmcli` adalah alat command line yang berbicara dengan daemon itu. Konfigurasi dipisahkan antara perangkat fisik dan profil koneksi: satu perangkat boleh punya banyak profil tetapi hanya satu yang aktif. `nmcli` dipakai untuk melihat perangkat, membuat profil statis atau DHCP, mengubah alamat, gateway, DNS, dan rute, lalu mengaktifkan profil dengan `connection up`. `device disconnect` diperlukan bila koneksi benar-benar harus dimatikan, karena `autoconnect` segera menghidupkan kembali profil yang hanya di-`down`.

Validasi dilakukan berlapis: link dan profil, alamat dan rute, resolusi nama, port yang mendengarkan, lalu aplikasi. Perintah kuncinya adalah `ip -br addr`, `ip route`, `getent hosts`, `host`, `dig`, `sudo ss -tulpn`, dan `curl`. Ingat bahwa `host` dan `dig` bertanya ke DNS, sementara hanya `getent` yang membaca `/etc/hosts`. Jangan mematikan firewall hanya untuk menguji konektivitas.

Profil NetworkManager disimpan sebagai berkas keyfile di `/etc/NetworkManager/system-connections/` dengan izin `600` milik root. Setelah menyunting keyfile dengan `sudo tee`, jalankan `sudo nmcli connection reload`, verifikasi dengan `nmcli -f TYPE,FILENAME,NAME connection`, lalu aktifkan ulang profil bila perlu. Hostname statis ada di `/etc/hostname` dan diatur dengan `hostnamectl`, resolusi lokal lewat `/etc/hosts` yang dibaca lebih dulu sesuai urutan NSS, dan server DNS lewat profil NetworkManager yang menulis `/etc/resolv.conf`.

## Checklist

- [ ] Anda dapat menjelaskan empat lapis TCP/IP, IPv4, IPv6, dan mode dual-stack RHEL.
- [ ] Anda dapat membuat dan mengubah profil dengan `nmcli`, termasuk alamat kedua dan autoconnect.
- [ ] Anda dapat memvalidasi alamat, rute, DNS, port, dan aplikasi secara berurutan.
- [ ] Anda dapat menyunting keyfile, memperbaiki izinnya, dan menjalankan `nmcli connection reload`.
- [ ] Anda dapat mengatur hostname dan DNS serta memverifikasinya dengan `getent`, `host`, dan `dig`.
- [ ] Anda selalu menyiapkan akses konsol saat mengubah koneksi yang dipakai SSH.

Pelajaran terkait: [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan), [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), dan [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan).
