# Guided Exercise 12: Memeriksa Koneksi Jaringan

Latihan ini memeriksa koneksi jaringan secara berlapis tanpa mengubah konfigurasi. Anda akan mencatat alamat, rute, DNS, port yang mendengarkan, dan hasil uji aplikasi, lalu menyimpulkan kondisi tiap lapisan.

## Tujuan

- Membaca perangkat, profil aktif, alamat, rute, dan DNS.
- Menguji gateway, resolusi nama, dan jalur paket.
- Memeriksa port yang mendengarkan dan menguji layanan HTTP lokal dengan `curl`.
- Menulis laporan singkat berisi hasil dan kesimpulan.

## Persiapan

Siapkan lab VM RHEL 9 dengan `sudo`. Jika `dig` belum ada, pasang paket `bind-utils` atau lewati langkah `dig` dan gunakan `getent`. `curl` dan `python3` umumnya sudah tersedia. Buat direktori kerja dan file laporan:

```bash
mkdir -p ~/lab12
REPORT=~/lab12/laporan-jaringan.txt
```

Gunakan satu shell agar variabel dan job latar belakang mudah dihentikan.

> [!TIP]
> Latihan ini hanya membaca konfigurasi. Jangan mengubah profil NetworkManager atau firewall; hentikan server HTTP sementara dengan `kill "$HTTP_PID"` setelah pengujian.

## Langkah

1. Catat identitas dan antarmuka. Tuliskan nama perangkat, nama profil, alamat dengan prefix, dan gateway:

```bash
hostnamectl --static
nmcli device status
nmcli connection show --active
ip -br addr
ip route
```

2. Uji loopback, gateway, dan alamat publik. Ping ke alamat publik bisa gagal bila ICMP difilter; catat hasilnya sebagai temuan, bukan kesimpulan mutlak:

```bash
ping -c 3 127.0.0.1
ping -c 3 <gateway>
ping -c 3 1.1.1.1
ip route get 1.1.1.1
```

3. Periksa DNS dan `/etc/hosts`:

```bash
cat /etc/resolv.conf
getent hosts localhost
getent hosts example.com
dig +short example.com
```

Jika tersedia, bandingkan dengan `dig +short example.com @1.1.1.1` untuk melihat apakah server DNS lokal bermasalah.

4. Periksa port yang mendengarkan dan prosesnya:

```bash
sudo ss -tulpn
ss -tln
```

Cara membaca alamat, rute, dan port dijelaskan di [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port).

Pilih satu port TCP lokal yang mendengarkan, misalnya port 22 atau port uji di langkah berikut.

5. Uji lapisan aplikasi dengan server HTTP sementara di loopback. Jalankan, uji dengan `curl -I`, lalu hentikan:

```bash
python3 -m http.server 8000 --bind 127.0.0.1 >/tmp/http-lab12.log 2>&1 &
HTTP_PID=$!
sleep 1
curl -I --max-time 5 http://127.0.0.1:8000/
kill "$HTTP_PID"
```

Hasil yang diharapkan adalah header `HTTP/1.0 200 OK`. Bila port 8000 terpakai, ganti dengan port lain dan sesuaikan URL.

Contoh output (nilai dapat berbeda):

```text
$ curl -I --max-time 5 http://127.0.0.1:8000/
HTTP/1.0 200 OK
Server: SimpleHTTP/0.6 Python/3.11
Date: Mon, 21 Dec 2026 12:05:10 GMT
Content-type: text/html
Content-Length: 912
```

6. Uji sambungan ke port SSH memakai `nc` bila tersedia, atau `/dev/tcp` Bash:

```bash
nc -vz 127.0.0.1 22
timeout 3 bash -c 'head -c 40 < /dev/tcp/127.0.0.1/22' || true
```

Anda seharusnya melihat teks banner `SSH-2.0-OpenSSH...`.

7. Tulis laporan yang memuat nama perangkat, profil, alamat/prefix, gateway, DNS, hasil ping, hasil resolusi nama, port yang dipilih, hasil `curl`, dan kesimpulan lapisan mana yang bermasalah bila ada. Anda dapat memulai dengan ringkasan perintah:

```bash
{
  echo "== $(date -Is)"
  hostnamectl --static
  ip -br addr
  ip route
  cat /etc/resolv.conf
  ss -tln
} > "$REPORT"
```

Lalu tambahkan catatan hasil pengujian dan kesimpulan Anda ke file yang sama.

## Verifikasi

- Laporan memuat perangkat, profil aktif, alamat/prefix, gateway, dan server DNS.
- Ada hasil pengujian loopback, gateway, dan alamat publik yang ditandai berhasil atau gagal.
- Resolusi nama diuji dengan `getent` dan, bila tersedia, `dig`.
- Server HTTP sementara mengembalikan `200 OK` dan sudah dihentikan setelah pengujian.
- Port SSH diuji dan banner OpenSSH terlihat, atau penyebab kegagalannya dicatat.

## Troubleshooting

Jika `dig: command not found`, pasang `bind-utils` dengan `sudo dnf install bind-utils` atau gunakan `getent hosts`. Jika `python3 -m http.server` gagal karena alamat sudah dipakai, pilih port lain. Bila `ss` tidak menampilkan nama proses, jalankan dengan `sudo`. Jika `nc` tidak terpasang, gunakan alternatif `/dev/tcp` di atas. Ingat bahwa ping yang diblokir tidak otomatis berarti host mati; ulangi pengujian dengan port TCP bila perlu. Untuk menafsirkan kegagalan per lapisan, lihat [Troubleshooting Jaringan Berlapis](/system-administration/057-troubleshooting-jaringan-berlapis).

## Pembersihan dan pemulihan

Hentikan server HTTP sementara bila masih berjalan, lalu pastikan port uji tidak lagi terbuka:

```bash
if [ -n "${HTTP_PID:-}" ]; then kill "$HTTP_PID"; fi
pgrep -af 'python3 -m http.server'
sudo ss -tlnp | grep 8080 || true
```

Latihan ini tidak mengubah profil NetworkManager maupun aturan firewalld. Jika laporan sudah dinilai dan tidak diperlukan lagi, hapus direktori kerja `rm -r ~/lab12`; simpan laporan bila masih menjadi bukti.

Pelajaran terkait: [IP, Routing, DNS, dan Port](/system-administration/056-ip-routing-dns-dan-port) dan [Troubleshooting Jaringan Berlapis](/system-administration/057-troubleshooting-jaringan-berlapis).
