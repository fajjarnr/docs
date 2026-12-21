# Lab: Mengelola Jaringan

Lab ini memberi Anda pengalaman membuat profil jaringan statis tanpa mengganggu koneksi utama VM. Anda membuat antarmuka uji `dummy0` melalui NetworkManager, mengatur alamat, gateway, DNS, dan metrik rute, lalu memverifikasi konfigurasi serta nama host lokal.

## Tujuan

Membuat dan mengaktifkan koneksi NetworkManager dengan `nmcli`, memeriksa alamat IP dan tabel rute, mengatur resolusi nama lokal lewat `/etc/hosts`, dan membuktikan konfigurasi bertahan setelah koneksi dimatikan lalu dinyalakan.

## Persiapan

Gunakan VM RHEL 9 dengan akses `sudo` dan snapshot VM. Periksa koneksi yang sedang aktif agar tidak mengubah koneksi utama:

```bash
nmcli device status
nmcli connection show --active
ip route show default
```

Catat nama koneksi utama dan gateway-nya. Lab ini memakai antarmuka `dummy0` dengan subnet dokumentasi `192.0.2.0/24`, gateway `192.0.2.1`, dan DNS `192.0.2.53`. Metrik rute sengaja dibuat lebih tinggi dari koneksi utama agar default route utama tidak terganggu.

## Langkah 1: membuat profil koneksi statis

```bash
sudo nmcli connection add type dummy ifname dummy0 con-name lab123 \
  ipv4.method manual \
  ipv4.addresses 192.0.2.50/24 \
  ipv4.gateway 192.0.2.1 \
  ipv4.dns 192.0.2.53 \
  ipv4.route-metric 500 \
  connection.autoconnect yes
sudo nmcli connection up lab123
```

Checkpoint: perintah pertama melaporkan koneksi `lab123` berhasil dibuat, dan perintah kedua mengaktifkannya.

## Langkah 2: memeriksa alamat, rute, dan DNS

```bash
nmcli -f ipv4.method,ipv4.addresses,ipv4.gateway,ipv4.dns,connection.autoconnect connection show lab123
ip -br addr show dummy0
ip route show 192.0.2.0/24
ip route show default
```

Contoh output (nilai dapat berbeda):

```text
$ ip -br addr show dummy0
dummy0           UP             192.0.2.50/24
$ ip route show 192.0.2.0/24
192.0.2.0/24 dev dummy0 proto kernel scope link src 192.0.2.50 metric 500
$ ip route show default
default via 198.51.100.1 dev enp1s0 proto dhcp src 198.51.100.10 metric 100
default via 192.0.2.1 dev dummy0 proto static metric 500
```

Koneksi utama tetap berada di metrik 100 sehingga tetap dipilih untuk lalu lintas umum. Gateway `192.0.2.1` tidak harus dapat di-ping karena subnet ini hanya untuk latihan konfigurasi.

## Langkah 3: menambahkan resolusi nama lokal

Cadangkan `/etc/hosts`, lalu tambahkan satu baris untuk `lab123.lab.example.com`:

```bash
sudo cp -a /etc/hosts /root/hosts.bak-123
echo "192.0.2.50 lab123.lab.example.com lab123" | sudo tee -a /etc/hosts > /dev/null
getent hosts lab123.lab.example.com
getent hosts lab123
```

Checkpoint: kedua perintah `getent` menampilkan `192.0.2.50` dan nama yang sesuai.

## Langkah 4: menguji persistensi koneksi

```bash
sudo nmcli connection down lab123
sudo nmcli connection up lab123
nmcli connection show --active | grep lab123
ip -br addr show dummy0
```

Checkpoint: koneksi kembali aktif dan alamat `192.0.2.50/24` terpasang lagi. Opsi `connection.autoconnect yes` membuat koneksi ini aktif otomatis saat boot. Jika ingin membuktikan setelah reboot, catat waktu boot lalu jalankan `uptime -s`, `ip -br addr show dummy0`, dan `nmcli connection show --active` setelah login kembali.

## Kriteria verifikasi

- `nmcli connection show lab123` menampilkan `ipv4.method manual`, `ipv4.addresses 192.0.2.50/24`, `ipv4.gateway 192.0.2.1`, `ipv4.dns 192.0.2.53`, dan `connection.autoconnect yes`.
- `ip -br addr show dummy0` menampilkan `192.0.2.50/24`.
- `ip route show 192.0.2.0/24` menampilkan rute melalui `dummy0`.
- `getent hosts lab123.lab.example.com` mengembalikan `192.0.2.50`.
- Koneksi utama dan akses Anda ke VM tetap berfungsi.

## Pembersihan dan pemulihan

Hapus profil koneksi, hapus baris `/etc/hosts`, lalu pastikan koneksi utama tidak berubah:

```bash
sudo nmcli connection delete lab123
sudo sed -i '/lab123\.lab\.example\.com/d' /etc/hosts
getent hosts lab123.lab.example.com || echo "entri sudah dihapus"
nmcli device status
```

Jika ingin mengembalikan `/etc/hosts` persis seperti semula, salin cadangan: `sudo cp -a /root/hosts.bak-123 /etc/hosts` lalu hapus cadangan. Snapshot VM juga dapat dipakai sebagai pemulihan penuh.

Pelajaran terkait: [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama), dan [Lab: Mengelola Jaringan](/system-administration/092-lab-mengelola-jaringan).
