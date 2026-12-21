# Guided Exercise: Hostname dan DNS

Latihan ini membedakan hostname statis dan transient, mengubah hostname sementara, menambah alias di `/etc/hosts`, mengatur DNS pada profil NetworkManager, lalu memverifikasi dan memulihkan semuanya. Anda memerlukan VM RHEL 9 dengan akses `sudo` dan akses konsol hypervisor.

## Tujuan dan persiapan

Tujuan latihan adalah mengatur hostname dengan `hostnamectl`, melihat apa yang berubah setelah reboot, menambah pemetaan lokal dan alias di `/etc/hosts` memakai `sudo tee -a`, mengatur DNS melalui `nmcli connection modify`, dan membedakan hasil `getent`, `host`, serta `dig`. Catat keadaan awal:

```bash
hostname
hostnamectl status
cat /etc/hosts
nmcli connection show --active
cat /etc/resolv.conf
```

Contoh memakai profil aktif `ens192-auto`, hostname baru `lab-net01.lab.example.com`, dan alamat `192.0.2.61`. Sesuaikan dengan lab Anda.

> [!WARNING]
> Mengubah DNS atau mengaktifkan ulang profil dapat memutus sesi SSH. Lakukan dari konsol hypervisor atau sesi cadangan.

## Langkah 1: Ubah hostname statis

```bash
sudo hostnamectl set-hostname lab-net01.lab.example.com
hostnamectl --static
cat /etc/hostname
```

Keluaran harus menampilkan `lab-net01.lab.example.com`. Nilai di `/etc/hostname` inilah yang dibaca saat jaringan mulai, dan setelah hostname statis diatur, kolom transient tidak lagi muncul di `hostnamectl status`. Buka sesi shell baru untuk melihat prompt yang diperbarui.

## Langkah 2: Lihat perilaku hostname sementara

Perintah `hostname` dapat mengubah hostname pada sistem yang berjalan tanpa menyentuh berkas konfigurasi:

```bash
sudo hostname sementara
hostname
cat /etc/hostname
```

Prompt dan `hostname` menampilkan `sementara`, tetapi `/etc/hostname` tetap berisi nilai statis. Setelah sistem di-reboot, hostname kembali ke nilai statis. Ini menunjukkan beda antara identitas runtime dan identitas persisten.

## Langkah 3: Tambah entri dan alias di /etc/hosts

Tambahkan pemetaan alamat ke nama baru sekaligus alias `lab-net`:

```bash
printf '%s\n' '192.0.2.61 lab-net01.lab.example.com lab-net01' | sudo tee -a /etc/hosts
tail -n 3 /etc/hosts
getent hosts lab-net01.lab.example.com
getent hosts lab-net
host lab-net
ping -c3 lab-net
```

`getent` harus menampilkan `192.0.2.61` untuk nama maupun aliasnya. Sebaliknya, `host lab-net` bisa mengembalikan `NXDOMAIN` karena perintah itu bertanya langsung ke DNS dan tidak membaca `/etc/hosts`.

`ping -c3 lab-net` mengirim tiga paket ICMP ke alamat yang diberikan `/etc/hosts` untuk alias itu. Balasan dari `192.0.2.61` membuktikan pemetaan lokal benar-benar dipakai untuk menerjemahkan nama, bukan hanya terbaca oleh `getent`.

## Langkah 4: Atur DNS pada profil NetworkManager

```bash
sudo nmcli connection modify ens192-auto ipv4.dns "192.0.2.1 1.1.1.1"
sudo nmcli connection modify ens192-auto +ipv4.dns 1.1.1.1
sudo nmcli connection modify ens192-auto ipv4.dns-search "lab.example.com"
sudo nmcli connection up ens192-auto
cat /etc/resolv.conf
getent hosts example.com
dig +short example.com @192.0.2.1
```

Perintah pertama mengganti seluruh daftar DNS, sedangkan tanda `+` pada perintah kedua menambah satu nameserver tanpa menghapus yang lain. Bila koneksi ke DNS lab tidak tersedia, catat kegagalannya tetapi pastikan baris `nameserver` dan `search lab.example.com` muncul di `/etc/resolv.conf`.

## Langkah 5: Pulihkan keadaan semula

Kembalikan hostname dan hapus entri yang ditambahkan:

```bash
sudo hostnamectl set-hostname <hostname-awal>
sudo sed -i '/lab-net01\.lab\.example\.com/d' /etc/hosts
sudo nmcli connection modify ens192-auto ipv4.dns "" ipv4.dns-search ""
sudo nmcli connection up ens192-auto
hostnamectl --static
tail -n 3 /etc/hosts
cat /etc/resolv.conf
```

Sesuaikan `<hostname-awal>` dengan catatan di bagian persiapan. Bila profil awal memakai DNS statis, isi kembali nilainya; bila DNS berasal dari DHCP, kosongkan agar DNS DHCP dipakai lagi.

## Kriteria verifikasi

- `hostnamectl --static` menampilkan hostname baru saat latihan dan hostname awal setelah pemulihan.
- Hostname sementara hilang setelah reboot, membuktikan `/etc/hostname` tidak berubah.
- `getent hosts` menemukan nama dan alias dari `/etc/hosts`, sementara `host` menunjukkan bahwa DNS tidak mengenalinya.
- `/etc/resolv.conf` memuat nameserver dan search domain yang diatur saat latihan.
- Setelah pemulihan, hostname, `/etc/hosts`, dan `/etc/resolv.conf` kembali sesuai catatan awal.

## Pembersihan dan pemulihan

Pastikan entri `lab-net01` sudah terhapus dari `/etc/hosts` dan hostname awal sudah aktif. Bila sesi SSH terputus, masuk lewat konsol hypervisor dan jalankan kembali perintah pemulihan. Bila VM ingin dikembalikan bersih, kembalikan snapshot sebelum latihan.

Pelajaran terkait: [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama) dan [Memvalidasi Konfigurasi Jaringan](/system-administration/084-memvalidasi-konfigurasi-jaringan).
