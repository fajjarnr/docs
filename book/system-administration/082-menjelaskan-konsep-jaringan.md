# Menjelaskan Konsep Jaringan

Konfigurasi jaringan yang benar bergantung pada pemahaman alamat IP, prefix, gateway, rute, dan DNS. Tanpa itu, perintah seperti `nmcli` hanya menjadi rangkaian hafalan. Pelajaran ini merangkum konsep inti yang dipakai RHEL 9 saat mengonfigurasi dan memvalidasi antarmuka jaringan.

## Antarmuka, alamat IP, dan prefix

Setiap antarmuka jaringan memiliki nama seperti `ens192` atau `enp1s0` dan alamat IP. IPv4 ditulis dalam empat oktet desimal, misalnya `192.0.2.10`. Bagian setelah garis miring adalah panjang prefix yang menentukan ukuran subnet. Prefix `/24` berarti 24 bit pertama adalah bagian jaringan, sehingga subnet mencakup `192.0.2.0` sampai `192.0.2.255` dengan 254 alamat host yang dapat dipakai.

Dua perangkat yang berada di subnet yang sama dapat berkomunikasi langsung melalui ARP. Perangkat di subnet berbeda harus melewati gateway. Karena itu alamat host dan prefix tidak boleh dikarang: alamat harus berada di subnet yang benar dan tidak bentrok dengan host lain.

## Gateway, rute, dan forwarding

Gateway default adalah alamat router di subnet lokal yang menerima paket untuk tujuan di luar subnet. Tanpa rute default, host hanya dapat menjangkau subnetnya sendiri. Kernel menyimpan tabel rute; entri `default via 192.0.2.1 dev ens192` menunjukkan bahwa semua tujuan yang tidak punya rute lebih spesifik dikirim ke gateway tersebut.

Rute tambahan dapat berupa subnet statis, misalnya `198.51.100.0/24 via 192.0.2.1`, atau rute yang dipelajari dari DHCP. Saat memilih rute, kernel memakai pencocokan prefix terpanjang terlebih dahulu, lalu metric terkecil. Anda dapat memeriksa rute yang dipakai untuk tujuan tertentu dengan `ip route get <alamat>`.

## DNS dan resolusi nama

Aplikasi biasanya memanggil nama host, bukan alamat IP. Resolusi nama di RHEL 9 dilakukan lewat Name Service Switch (NSS) yang urutannya ada di `/etc/nsswitch.conf`. Urutan umum `files dns` berarti `/etc/hosts` dibaca lebih dulu, lalu server DNS. NetworkManager menulis daftar server DNS dari profil aktif ke `/etc/resolv.conf`.

DNS menerjemahkan nama menjadi alamat A (IPv4) atau AAAA (IPv6). Jika server DNS tidak terjangkau, resolusi gagal walaupun konektivitas ke alamat IP biasa bekerja. Perintah `getent hosts <nama>` mengikuti urutan NSS, sedangkan `dig` bertanya langsung ke server DNS.

## Port, protokol, dan IPv6

Aplikasi jaringan berkomunikasi lewat port TCP atau UDP. Server yang menyediakan layanan membuka port dan menunggu koneksi, misalnya `sshd` di TCP 22 atau web di TCP 80 dan 443. Klien memilih port sumber sementara dan menghubungi alamat tujuan beserta portnya. Firewall dapat memblokir port tertentu tanpa memblokir seluruh host.

IPv6 bekerja paralel dengan IPv4. Alamat ditulis dalam notasi heksadesimal dan dipisahkan titik dua, misalnya `2001:db8:10::20/64`, dengan `::1` sebagai loopback. RHEL 9 biasanya mengaktifkan IPv6 secara otomatis. Jangan menonaktifkannya tanpa alasan karena banyak layanan lokal memakai loopback IPv6.

## Perintah dasar untuk membaca konfigurasi

```bash
ip -br addr
ip route
cat /etc/resolv.conf
getent hosts servera.lab.example.com
sudo ss -tulpn
```

Contoh output (nilai dapat berbeda):

```text
lo               UNKNOWN        127.0.0.1/8 ::1/128
ens192           UP             192.0.2.10/24 fe80::5054:ff:fe12:3456/64
default via 192.0.2.1 dev ens192 proto static metric 100
192.0.2.0/24 dev ens192 proto kernel scope link src 192.0.2.10 metric 100
```

> [!TIP]
> Perintah `ip` mengubah keadaan kernel secara langsung dan bersifat sementara. Perubahan permanen dilakukan lewat profil NetworkManager, bukan dengan `ip addr add`, agar bertahan setelah reboot atau reset koneksi.

## Checklist

- [ ] Anda dapat membaca alamat dan prefix `/24` beserta subnetnya.
- [ ] Anda dapat menjelaskan fungsi gateway default dan rute statis.
- [ ] Anda dapat membedakan resolusi lewat `/etc/hosts` dan DNS.
- [ ] Anda dapat membedakan port TCP dan UDP serta membaca listener dengan `ss`.
- [ ] Anda memahami dasar IPv6 dan alasan tidak menonaktifkannya.

Pelajaran terkait: [Kuis: Konsep Jaringan](/system-administration/083-kuis-konsep-jaringan), [Memvalidasi Konfigurasi Jaringan](/system-administration/084-memvalidasi-konfigurasi-jaringan), dan [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line).
