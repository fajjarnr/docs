# Guided Exercise: Validasi Konfigurasi Jaringan

Latihan ini memeriksa koneksi jaringan secara berlapis tanpa mengubah konfigurasi. Anda akan mengidentifikasi antarmuka lewat alamat MAC, mencatat alamat, rute, DNS, dan port yang mendengarkan, melacak jalur ke host lain, lalu menyimpulkan kondisi tiap lapisan dalam laporan.

## Tujuan dan persiapan

Tujuan latihan adalah menemukan nama antarmuka dari alamat hardware, membaca profil aktif, alamat, statistik, rute, dan DNS, menguji gateway serta resolusi nama, melacak hop, memeriksa port dan layanan HTTP lokal, lalu menulis laporan singkat. Nama antarmuka ditentukan oleh jenis bus dan urutan deteksi saat boot, sehingga bisa berbeda antar platform, misalnya `ens06` atau `en1p2`.

Anda memerlukan VM RHEL 9 dengan akses `sudo`. Bila `dig` belum ada, pasang `bind-utils` atau gunakan `getent`. Buat direktori kerja dan berkas laporan:

```bash
mkdir -p ~/lab12
REPORT=~/lab12/laporan-jaringan.txt
```

> [!TIP]
> Latihan ini hanya membaca konfigurasi. Jangan mengubah profil NetworkManager atau firewall; hentikan server HTTP sementara setelah pengujian.

## Langkah 1: Petakan antarmuka dari alamat MAC

Alamat hardware tercantum setelah `link/ether`. Temukan antarmuka yang memakai alamat `52:54:00:00:fa:0a` dan pakai nama itu menggantikan `enX` pada langkah berikutnya.

```bash
ip link
ip -br addr
```

Catat nama perangkat, alamat dengan prefix, dan alamat link-local. Satu antarmuka boleh memiliki lebih dari satu alamat IPv4 atau IPv6.

## Langkah 2: Baca statistik dan rute

```bash
ip -s link show enX
ip route
hostnamectl --static
nmcli device status
nmcli connection show --active
```

Perhatikan kolom `errors` dan `dropped` pada RX maupun TX, lalu catat rute default beserta gateway dan metric-nya. Uji loopback, gateway, dan alamat publik:

```bash
ping -c 3 127.0.0.1
ping -c 3 "$(ip route show default | awk '{print $3; exit}')"
ping -c 3 1.1.1.1
ip route get 1.1.1.1
```

Ping ke alamat publik bisa gagal bila ICMP difilter. Catat hasilnya sebagai temuan, bukan kesimpulan mutlak.

## Langkah 3: Lacak jalur ke host lain

Untuk melihat router perantara antara mesin Anda dan tujuan, jalankan:

```bash
tracepath classroom.example.com
```

Tiap baris menunjukkan satu hop beserta waktu tempuh dan perubahan MTU. Tanda `asymm` berarti jalur pulang berbeda dari jalur pergi. Bila `tracepath` tidak tersedia, `traceroute` adalah alternatifnya.

## Langkah 4: Periksa DNS

```bash
cat /etc/resolv.conf
getent hosts localhost
getent hosts example.com
dig +short example.com
```

Bila `dig` tersedia, bandingkan dengan `dig +short example.com @1.1.1.1` untuk melihat apakah server DNS lokal bermasalah.

## Langkah 5: Periksa port dan layanan lokal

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

## Langkah 6: Tulis laporan

```bash
{
  echo "== $(date -Is)"
  hostnamectl --static
  ip link
  ip -br addr
  ip -s link show enX
  ip route
  cat /etc/resolv.conf
  ss -tln
  tracepath classroom.example.com
} > "$REPORT"
```

Tambahkan catatan hasil pengujian dan kesimpulan lapisan mana yang bermasalah bila ada.

## Kriteria verifikasi

- Antarmuka berhasil dipetakan dari alamat MAC `52:54:00:00:fa:0a`.
- Laporan memuat profil aktif, alamat/prefix, gateway, server DNS, dan statistik antarmuka.
- Ada hasil pengujian loopback, gateway, dan alamat publik yang ditandai berhasil atau gagal.
- Jalur ke `classroom.example.com` tercatat beserta hop dan waktu tempuhnya.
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
