# Firewalld: Zone dan Service

Firewalld adalah pengelola firewall default di RHEL 9. Ia membagi aturan ke dalam zone, menyimpan konfigurasi runtime dan permanen secara terpisah, dan memakai nftables sebagai backend. Pelajaran ini fokus pada cara membaca zone dan membuka layanan atau port dengan aman.

## Zone dan pola pikir default-deny

Zone adalah kumpulan aturan untuk antarmuka atau sumber dengan tingkat kepercayaan tertentu. Zone default di RHEL 9 biasanya `public`, yang menolak semua koneksi masuk kecuali layanan yang diizinkan. Lihat kondisi saat ini:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --list-all
sudo firewall-cmd --get-zones
```

`--list-all` menampilkan antarmuka, source, service, port, dan rich rule pada zone default. Untuk zone lain:

```bash
sudo firewall-cmd --zone=internal --list-all
sudo firewall-cmd --list-all-zones
```

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-all
public (active)
  target: default
  interfaces: eth0
  services: cockpit dhcpv6-client ssh
  ports: 8443/tcp
  rich rules:
```

Alur keputusan paket masuk dapat digambarkan sederhana:

```mermaid
flowchart TD
    A[Paket masuk] --> B[Cocokkan antarmuka atau source ke zone]
    B --> C[Cocokkan service port atau rich rule]
    C --> D{Diizinkan?}
    D -->|Ya| E[Accept]
    D -->|Tidak| F[Drop oleh target zone]
```

Zone bawaan yang sering dipakai:

| Zone | Kepercayaan | Pemakaian umum |
| --- | --- | --- |
| `public` | Rendah, default RHEL 9 | Server yang terhubung ke jaringan |
| `internal` | Sedang | Jaringan internal tepercaya |
| `trusted` | Tinggi | Menerima semua lalu lintas, hindari di antarmuka publik |
| `drop` | Rendah | Paket masuk dibuang tanpa respons |
| `work` | Sedang | Workstation di jaringan kantor |

Pola pikirnya default-deny: hanya buka yang benar-benar dibutuhkan. Jangan langsung mematikan firewalld saat koneksi gagal. Cari tahu port dan protokol layanannya, lalu buka secara spesifik. Saat membuka akses, pastikan Anda masih punya sesi lain atau akses konsol, sebab aturan keliru bisa memutus SSH Anda sendiri.

## Runtime dan konfigurasi permanen

Firewalld menyimpan dua konfigurasi. Perubahan tanpa `--permanent` hanya berlaku di runtime sampai reboot atau reload. Perubahan dengan `--permanent` disimpan di `/etc/firewalld/` dan berlaku setelah `--reload` atau reboot.

```bash
# runtime saja
sudo firewall-cmd --add-service=https

# permanen
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
```

Simpan perubahan runtime yang sudah teruji dengan:

```bash
sudo firewall-cmd --runtime-to-permanent
sudo firewall-cmd --permanent --zone=public --list-ports
```

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --runtime-to-permanent
success
$ sudo firewall-cmd --permanent --zone=public --list-ports
8443/tcp
```

`--runtime-to-permanent` menyalin seluruh perubahan runtime di semua zona, bukan hanya aturan yang terakhir Anda uji. Tinjau `sudo firewall-cmd --list-all-zones` sebelum menjalankannya, lalu verifikasi konfigurasi permanen dengan `sudo firewall-cmd --permanent --list-all`.

`--reload` memuat ulang konfigurasi permanen dan membuang perubahan runtime yang belum disimpan. Setelah reload, verifikasi dengan `--list-all`, bukan hanya `--list-services`, karena aturan bisa ada di zona atau interface yang berbeda.

> [!WARNING]
> `firewall-cmd --reload` menghapus semua aturan runtime yang belum disimpan. Jika Anda menguji aturan tanpa `--permanent`, jalankan `firewall-cmd --runtime-to-permanent` sebelum reload atau reboot; jangan mengandalkan aturan runtime untuk layanan produksi.

## Membuka service dan port

Service adalah definisi port dan modul yang dikenal firewalld, misalnya `ssh`, `http`, dan `https`. Port membuka nomor tertentu secara manual.

```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-port=8443/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
sudo firewall-cmd --list-ports
```

Untuk menutup, ganti `--add-` dengan `--remove-`. Daftar service yang dikenal bisa dilihat dengan `firewall-cmd --get-services`, dan detailnya ada di `/usr/lib/firewalld/services/`. Jika aplikasi tidak punya definisi service, buka port-nya langsung dan catat alasannya.

## Membuka SSH dengan urutan aman

SSH adalah jalur administrasi Anda, jadi perlakukan dengan hati-hati. Sebelum mengubah aturan, periksa antarmuka dan zone yang menanganinya:

```bash
ip -br addr
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --zone=public --list-services
```

Jika `ssh` belum ada di zone tersebut, tambahkan secara permanen lalu reload. Jangan menghapus service SSH dari runtime sebelum aturan baru terpasang; sesi baru Anda bisa terputus. Untuk membatasi SSH hanya dari jaringan admin, gunakan source atau [rich rule](/system-administration/131-rich-rule-dan-hardening-jaringan) yang dibahas di pelajaran berikutnya. Uji selalu dari klien kedua, bukan hanya dari sesi yang sedang terbuka.

## Checklist

- [ ] Zone default dan zone aktif dipahami.
- [ ] Setiap pembukaan layanan disimpan permanen dan diuji setelah reload.
- [ ] Perubahan runtime yang lolos uji disimpan dengan `--runtime-to-permanent`.
- [ ] Ada akses konsol cadangan sebelum mengubah aturan SSH.
- [ ] Daftar port yang dibuka punya alasan dan pemilik yang jelas.

Pelajaran terkait: [Rich Rule dan Hardening Jaringan](/system-administration/131-rich-rule-dan-hardening-jaringan), [Merencanakan Firewall dan Mengaudit Port Terbuka](/system-administration/132-audit-firewall-dan-port), dan [Lab 27: Hardening Layanan Jaringan](/system-administration/134-lab-27-hardening-jaringan).
