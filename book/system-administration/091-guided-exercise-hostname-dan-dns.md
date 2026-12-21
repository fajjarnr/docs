# Guided Exercise: Hostname dan DNS

Latihan ini mengubah hostname sementara, menambah entri `/etc/hosts`, mengatur DNS pada profil NetworkManager, lalu memverifikasi resolusi nama dan mengembalikan semula. Anda memerlukan VM RHEL 9 dengan akses `sudo` dan akses konsol hypervisor.

## Tujuan dan persiapan

Tujuan latihan adalah mengatur hostname dengan `hostnamectl`, menambah pemetaan lokal di `/etc/hosts` memakai `sudo tee -a`, mengatur DNS melalui `nmcli connection modify`, dan menguji dengan `getent` serta `dig`. Catat keadaan awal:

```bash
hostnamectl --static
cat /etc/hosts
nmcli connection show --active
cat /etc/resolv.conf
```

Contoh memakai profil aktif `ens192-auto`, hostname baru `lab-net01.lab.example.com`, dan alamat `192.0.2.61`. Sesuaikan dengan lab Anda.

> [!WARNING]
> Mengubah DNS atau mengaktifkan ulang profil dapat memutus sesi SSH. Lakukan dari konsol hypervisor atau sesi cadangan.

## Langkah 1: Ubah hostname

```bash
sudo hostnamectl set-hostname lab-net01.lab.example.com
hostnamectl --static
cat /etc/hostname
```

Keluaran harus menampilkan `lab-net01.lab.example.com`. Buka sesi shell baru untuk melihat prompt yang diperbarui.

## Langkah 2: Tambah entri /etc/hosts

Tambahkan pemetaan alamat ke nama baru dengan `sudo tee -a`:

```bash
printf '%s\n' '192.0.2.61 lab-net01.lab.example.com lab-net01' | sudo tee -a /etc/hosts
tail -n 3 /etc/hosts
getent hosts lab-net01.lab.example.com
```

`getent` harus menampilkan `192.0.2.61` dan nama host tersebut.

## Langkah 3: Atur DNS pada profil NetworkManager

```bash
sudo nmcli connection modify ens192-auto ipv4.dns "192.0.2.1 1.1.1.1"
sudo nmcli connection modify ens192-auto ipv4.dns-search "lab.example.com"
sudo nmcli connection up ens192-auto
cat /etc/resolv.conf
getent hosts example.com
dig +short example.com @192.0.2.1
```

Jika koneksi ke DNS lab tidak tersedia, catat kegagalannya tetapi pastikan baris `nameserver 192.0.2.1` dan `search lab.example.com` muncul di `/etc/resolv.conf`.

## Langkah 4: Pulihkan keadaan semula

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

Sesuaikan `<hostname-awal>` dengan catatan di bagian persiapan. Jika profil awal memakai DNS statis, isi kembali nilai dari catatan; jika DNS berasal dari DHCP, kosongkan nilai tersebut agar DNS DHCP dipakai kembali.

## Kriteria verifikasi

- `hostnamectl --static` menampilkan hostname baru saat latihan dan hostname awal setelah pemulihan.
- `getent hosts lab-net01.lab.example.com` mengembalikan alamat `192.0.2.61`.
- `/etc/resolv.conf` memuat nameserver dan search domain yang diatur saat latihan.
- Setelah pemulihan, hostname, `/etc/hosts`, dan `/etc/resolv.conf` kembali sesuai catatan awal.

## Pembersihan dan pemulihan

Pastikan entri `lab-net01` sudah terhapus dari `/etc/hosts` dan hostname awal sudah aktif. Jika sesi SSH terputus, masuk lewat konsol hypervisor dan jalankan kembali perintah pemulihan. Jika VM ingin dikembalikan bersih, kembalikan snapshot sebelum latihan.

Pelajaran terkait: [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama) dan [Memvalidasi Konfigurasi Jaringan](/system-administration/084-memvalidasi-konfigurasi-jaringan).
