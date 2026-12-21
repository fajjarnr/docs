# Guided Exercise: Validasi Konfigurasi Jaringan

Latihan ini memeriksa koneksi jaringan secara berlapis tanpa mengubah konfigurasi. Anda akan mencatat alamat, rute, DNS, port yang mendengarkan, dan hasil uji aplikasi, lalu menyimpulkan kondisi tiap lapisan.

## Tujuan dan persiapan

Tujuan latihan adalah membaca perangkat, profil aktif, alamat, rute, dan DNS; menguji gateway serta resolusi nama; memeriksa port dan layanan HTTP lokal; dan menulis laporan singkat. Anda memerlukan VM RHEL 9 dengan akses `sudo`. Jika `dig` belum ada, pasang `bind-utils` atau gunakan `getent`.

Buat direktori kerja dan file laporan:

```bash
mkdir -p ~/lab12
REPORT=~/lab12/laporan-jaringan.txt
```

> [!TIP]
> Latihan ini hanya membaca konfigurasi. Jangan mengubah profil NetworkManager atau firewall; hentikan server HTTP sementara setelah pengujian.

## Langkah 1: Catat antarmuka dan rute

```bash
hostnamectl --static
nmcli device status
nmcli connection show --active
ip -br addr
ip route
```

Catat nama perangkat, nama profil, alamat dengan prefix, dan gateway. Uji loopback, gateway, dan alamat publik:

```bash
ping -c 3 127.0.0.1
ping -c 3 "$(ip route show default | awk '{print $3; exit}')"
ping -c 3 1.1.1.1
ip route get 1.1.1.1
```

Ping ke alamat publik bisa gagal bila ICMP difilter. Catat hasilnya sebagai temuan, bukan kesimpulan mutlak.

## Langkah 2: Periksa DNS

```bash
cat /etc/resolv.conf
getent hosts localhost
getent hosts example.com
dig +short example.com
```

Bila `dig` tersedia, bandingkan dengan `dig +short example.com @1.1.1.1` untuk melihat apakah server DNS lokal bermasalah.

## Langkah 3: Periksa port dan layanan lokal

```bash
sudo ss -tulpn
ss -tln
```

Pilih satu port TCP lokal yang mendengarkan, misalnya port 22. Jalankan server HTTP sementara di loopback, uji dengan `curl -I`, lalu hentikan:

```bash
python3 -m http.server 8000 --bind 127.0.0.1 >/tmp/http-lab12.log 2>&1 &
HTTP_PID=$!
sleep 1
curl -I --max-time 5 http://127.0.0.1:8000/
kill "$HTTP_PID"
```

Hasil yang diharapkan adalah header `HTTP/1.0 200 OK`. Bila port 8000 terpakai, ganti port dan sesuaikan URL.

## Langkah 4: Tulis laporan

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

Tambahkan catatan hasil pengujian dan kesimpulan lapisan mana yang bermasalah bila ada.

## Kriteria verifikasi

- Laporan memuat perangkat, profil aktif, alamat/prefix, gateway, dan server DNS.
- Ada hasil pengujian loopback, gateway, dan alamat publik yang ditandai berhasil atau gagal.
- Resolusi nama diuji dengan `getent` dan, bila tersedia, `dig`.
- Server HTTP sementara mengembalikan `200 OK` dan sudah dihentikan.
- Port SSH diuji dan banner OpenSSH terlihat, atau penyebab kegagalannya dicatat.

## Pembersihan dan pemulihan

```bash
if [ -n "${HTTP_PID:-}" ]; then kill "$HTTP_PID"; fi
pgrep -af 'python3 -m http.server'
sudo ss -tlnp | grep 8000 || true
```

Latihan ini tidak mengubah profil NetworkManager maupun aturan firewalld. Hapus direktori kerja `rm -r ~/lab12` bila laporan sudah dinilai.

Pelajaran terkait: [Memvalidasi Konfigurasi Jaringan](/system-administration/084-memvalidasi-konfigurasi-jaringan) dan [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan).
