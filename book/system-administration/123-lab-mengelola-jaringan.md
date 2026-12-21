# Lab: Mengelola Jaringan

Lab ini membuat profil jaringan statis tanpa mengganggu koneksi utama VM. Anda menambahkan alamat, gateway, DNS, dan metrik rute pada antarmuka `dummy0`, mengubah hostname, mendaftarkan nama kanonik di `/etc/hosts`, lalu menambah alamat kedua dan memulihkan profil semula.

## Tujuan

- Membuat dan mengaktifkan koneksi NetworkManager dengan `nmcli`.
- Memeriksa alamat IP dan tabel rute.
- Menetapkan hostname statis dan nama kanonik lokal.
- Menambah alamat IP kedua tanpa menghapus yang lama.
- Membuktikan konfigurasi dapat dimatikan, dinyalakan, dan dikembalikan.

## Persiapan

Gunakan VM RHEL 9 dengan akses `sudo` dan snapshot. Periksa koneksi yang sedang aktif agar tidak mengubah koneksi utama:

```bash
nmcli device status
nmcli connection show --active
ip route show default
```

Catat nama koneksi utama dan gateway-nya. Lab memakai `dummy0` dengan subnet dokumentasi `192.0.2.0/24`, gateway `192.0.2.1`, dan DNS `192.0.2.53`. Metrik rute dibuat lebih tinggi dari koneksi utama agar default route utama tidak berubah.

> [!WARNING]
> Kesalahan perintah `nmcli` melalui SSH dapat mengunci sesi Anda. Kerjakan perubahan jaringan dari konsol VM atau terminal kedua yang tidak bergantung pada antarmuka yang diubah.

## Langkah 1: Membuat profil koneksi statis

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

Checkpoint: koneksi `lab123` berhasil dibuat lalu aktif.

## Langkah 2: Memeriksa alamat, rute, dan DNS

```bash
nmcli -f ipv4.method,ipv4.addresses,ipv4.gateway,ipv4.dns,connection.autoconnect connection show lab123
ip -br addr show dummy0
ip route show 192.0.2.0/24
ip route show default
```

```text
$ ip -br addr show dummy0
dummy0           UP             192.0.2.50/24
$ ip route show 192.0.2.0/24
192.0.2.0/24 dev dummy0 proto kernel scope link src 192.0.2.50 metric 500
$ ip route show default
default via 198.51.100.1 dev enp1s0 proto dhcp src 198.51.100.10 metric 100
default via 192.0.2.1 dev dummy0 proto static metric 500
```

Koneksi utama tetap berada di metrik 100 sehingga tetap dipilih. Gateway lab tidak perlu dapat di-ping karena subnet ini hanya untuk latihan konfigurasi.

## Langkah 3: Menetapkan hostname statis

```bash
sudo hostnamectl hostname lab123.lab.example.com
hostnamectl --static
hostname
```

Keluaran keduanya menampilkan nama baru. Jika organisasi Anda memakai nama lain, sesuaikan tetapi catat nilainya untuk laporan.

## Langkah 4: Menambahkan nama kanonik lokal

Cadangkan `/etc/hosts`, lalu tambahkan satu baris untuk nama kanonik alamat `192.0.2.10`:

```bash
sudo cp -a /etc/hosts /root/hosts.bak-123
echo "192.0.2.10 client-lab123" | sudo tee -a /etc/hosts > /dev/null
getent hosts client-lab123
ping -c2 client-lab123 || echo "alamat tujuan tidak tersedia di lab ini"
```

`ping` bisa gagal bila alamat tersebut tidak aktif di lingkungan Anda. Yang diuji adalah resolusi nama oleh `getent`, bukan konektivitas ke host bayangan.

## Langkah 5: Menambah alamat IP kedua

Gunakan tanda plus pada `ipv4.addresses` agar alamat lama tidak hilang:

```bash
sudo nmcli connection modify lab123 +ipv4.addresses '192.0.2.51/24'
sudo nmcli connection up lab123
ip -br addr show dummy0
nmcli -f ipv4.addresses connection show lab123
```

Kedua alamat, `192.0.2.50/24` dan `192.0.2.51/24`, harus muncul. Perubahan langsung aktif setelah koneksi dinaikkan kembali.

## Langkah 6: Menguji persistensi koneksi

```bash
sudo nmcli connection down lab123
sudo nmcli connection up lab123
nmcli connection show --active | grep lab123
ip -br addr show dummy0
```

Koneksi kembali aktif dengan alamatnya. Opsi `connection.autoconnect yes` membuat profil aktif otomatis saat boot. Untuk membuktikannya, catat `uptime -s`, lalu periksa `ip -br addr show dummy0` setelah login kembali.

## Langkah 7: Memulihkan keadaan awal

Aktifkan kembali profil utama yang sudah dicatat pada persiapan, misalnya:

```bash
sudo nmcli connection up "System ethX"
nmcli connection show --active
ip route show default
```

Pastikan alamat dan rute utama kembali seperti semula sebelum menutup sesi konsol.

## Kriteria verifikasi

- `nmcli connection show lab123` menampilkan `ipv4.method manual`, `ipv4.addresses 192.0.2.50/24`, gateway, DNS, dan `connection.autoconnect yes`.
- `ip -br addr show dummy0` menampilkan alamat pertama dan kedua.
- `getent hosts client-lab123` mengembalikan `192.0.2.10`.
- `hostnamectl --static` menampilkan `lab123.lab.example.com`.
- Koneksi utama dan akses Anda ke VM tetap berfungsi setelah pemulihan.

## Pembersihan dan pemulihan

```bash
sudo nmcli connection delete lab123
sudo sed -i '/client-lab123/d' /etc/hosts
getent hosts client-lab123 || echo "entri sudah dihapus"
nmcli device status
```

Kembalikan hostname dan `/etc/hosts` dari cadangan atau snapshot bila ingin kondisi persis seperti awal. Hapus `/root/hosts.bak-123` setelah selesai.

Pelajaran terkait: [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama), dan [Lab: Mengelola Jaringan](/system-administration/092-lab-mengelola-jaringan).
