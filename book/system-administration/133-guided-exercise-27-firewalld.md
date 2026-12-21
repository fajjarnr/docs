# Guided Exercise 27: Firewalld dan Audit Port

Latihan ini membuka port uji secara sementara, membuktikan aturannya dari host lain, lalu menutupnya kembali. Anda juga memastikan perubahan runtime tidak tertinggal setelah reload serta memeriksa tidak ada listener uji yang masih berjalan.

## Tujuan

- Mengaudit zona, aturan, dan port yang mendengarkan.
- Menjalankan listener HTTP terkendali di port 8080.
- Membuka port hanya di runtime, menguji dari host klien, lalu menutup dan reload.
- Menghindari terkunci dari SSH.

## Persiapan

Gunakan VM RHEL 9 server dan satu host klien (VM kedua atau hypervisor) yang bisa menjangkau IP server. Buat snapshot. Siapkan akses konsol atau sesi SSH kedua. Pastikan `curl` ada di klien dan `python3` ada di server; jika belum:

```bash
sudo dnf install curl python3
```

Jangan menghapus service `ssh` dari zona aktif dan jangan memakai panic mode saat bekerja lewat SSH. Dasar zone dan service ada di [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service), sedangkan aturan rinci ada di [Rich Rule dan Hardening Jaringan](/system-administration/131-rich-rule-dan-hardening-jaringan).

## Langkah

1. Catat kondisi awal:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --list-all
sudo firewall-cmd --list-ports
sudo ss -tulpn
```

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-ports
8080/tcp
$ sudo firewall-cmd --zone=public --list-all
public (active)
  target: default
  interfaces: enp1s0
  services: cockpit dhcpv6-client ssh
  ports: 8080/tcp
```

2. Jalankan listener uji di direktori sementara:

```bash
mkdir -p /tmp/fwtest
echo "uji firewalld" > /tmp/fwtest/index.html
cd /tmp/fwtest
nohup python3 -m http.server 8080 --bind 0.0.0.0 >/tmp/fwtest.log 2>&1 &
echo $! > /tmp/fwtest.pid
sudo ss -tlnp | grep ':8080'
```

> [!WARNING]
> Listener `python3 -m http.server` mengikat `0.0.0.0` dan menyajikan isi direktori ke seluruh jaringan yang bisa menjangkaunya. Jalankan hanya di lab, di belakang firewall, dan hentikan setelah pengujian.

3. Dari host klien, coba akses sebelum port dibuka. Hasilnya harus gagal atau timeout:

```bash
curl --max-time 5 http://IP-SERVER:8080/
```

4. Buka port hanya untuk runtime, tanpa `--permanent`:

```bash
sudo firewall-cmd --add-port=8080/tcp
sudo firewall-cmd --list-ports
```

5. Uji lagi dari host klien. Anda harus melihat daftar direktori atau isi `index.html`:

```bash
curl --max-time 5 http://IP-SERVER:8080/
```

6. Tutup kembali port, lalu reload untuk memastikan konfigurasi permanen bersih:

```bash
sudo firewall-cmd --remove-port=8080/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-ports
```

7. Hentikan listener dan bersihkan file uji:

```bash
kill "$(cat /tmp/fwtest.pid)"
sudo ss -tlnp | grep ':8080' || echo "tidak ada listener 8080"
rm -rf /tmp/fwtest /tmp/fwtest.log /tmp/fwtest.pid
```

> [!CAUTION]
> Periksa path sebelum menjalankan `rm -rf`. Pastikan hanya `/tmp/fwtest`, `/tmp/fwtest.log`, dan `/tmp/fwtest.pid` yang terhapus; jangan pernah menjalankan perintah ini dengan path yang tidak cocok dengan direktori uji.

## Verifikasi

- Akses dari klien gagal sebelum port dibuka, berhasil setelah `--add-port`, dan gagal lagi setelah ditutup.
- `sudo firewall-cmd --list-ports` tidak lagi memuat `8080/tcp`, dan service `ssh` tetap ada.
- `sudo firewall-cmd --permanent --list-ports` juga tidak memuat `8080/tcp`.
- `sudo ss -tlnp` tidak menunjukkan listener di port 8080.
- `systemctl is-active firewalld` menunjukkan `active`.

## Hint

Jika akses dari server sendiri berhasil padahal port belum dibuka, itu karena loopback; selalu uji dari host lain. Jika klien tidak bisa terhubung sama sekali, periksa alamat IP server, rute, dan apakah listener mengikat `0.0.0.0`. Jika port 8080 sudah terbuka di konfigurasi awal, pilih port lain dan catat baseline-nya.

Pelajaran terkait: [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service), [Merencanakan Firewall dan Mengaudit Port Terbuka](/system-administration/132-audit-firewall-dan-port), dan [Lab 27: Hardening Layanan Jaringan](/system-administration/134-lab-27-hardening-jaringan).
