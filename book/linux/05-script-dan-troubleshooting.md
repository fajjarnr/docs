# Shell script dan troubleshooting

Otomasi kecil yang andal lebih berharga daripada skrip panjang yang rapuh. Bab ini membahas cara menulis bash script yang berhenti saat gagal, mengembalikan kode keluar yang berarti, lalu memakai log dan urutan pemeriksaan sistematis untuk menelusuri gangguan layanan.

## Struktur skrip bash

Skrip dimulai dengan shebang yang menunjuk interpreter, lalu sebaiknya memuat mode ketat. `set -e` menghentikan skrip saat perintah gagal, `set -u` menganggap variabel belum terdefinisi sebagai error, dan `set -o pipefail` membuat pipeline gagal bila salah satu perintah di dalamnya gagal, bukan hanya perintah terakhir.

```bash
#!/usr/bin/env bash
set -euo pipefail

log() {
  printf '%s %s\n' "$(date -Is)" "$*" >&2
}

main() {
  local target="${1:?usage: $0 <directory>}"
  [[ -d "$target" ]] || { log "not a directory: $target"; exit 2; }
  log "memeriksa $target"
  find "$target" -type f -mtime +30 -print
}

main "$@"
```

`${1:?...}` gagal dengan pesan jelas bila argumen tidak diberikan. `local` membatasi variabel di dalam fungsi. Mengutip `"$target"` mencegah masalah spasi dan globbing. Parameter `"$@"` meneruskan seluruh argumen dengan benar.

## Exit code dan penanganan error

Setiap perintah mengembalikan kode keluar. Nol berarti sukses, bukan nol berarti gagal. Kode terakhir tersedia di `$?`. Skrip yang dipanggil otomatis, cron, atau systemd harus mengembalikan kode yang mencerminkan keberhasilan.

```bash
if systemctl is-active --quiet nginx; then
  echo "nginx aktif"
else
  echo "nginx tidak aktif" >&2
  exit 1
fi

curl -fsS https://localhost/health || {
  echo "health check gagal" >&2
  exit 3
}
```

`set -e` tidak menangkap kegagalan di dalam kondisi `if`, perintah di sisi kiri `&&` atau `||`, dan beberapa konteks lain. Karena itu periksa hasil perintah penting secara eksplisit. `trap` berguna untuk membersihkan sumber daya sementara dan melaporkan error.

```bash
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT
trap 'echo "gagal di baris $LINENO" >&2' ERR
```

Gunakan `shellcheck` bila tersedia. Alat ini menangkap kutipan yang hilang, variabel salah eja, dan pola berbahaya lain sebelum skrip sampai ke server.

## Log dan jejak kejadian

Log adalah sumber fakta saat troubleshooting. Di sistem dengan systemd, `journalctl` adalah pintu utama: filter berdasarkan unit, waktu, dan prioritas. Untuk aplikasi yang menulis file sendiri, gunakan `tail -f` atau `less +F`, lalu cari pola error dengan `grep`. Catat zona waktu; perbedaan waktu server dan log aplikasi sering menyesatkan.

```bash
journalctl -u myapp --since '2026-01-01 10:00' --until '2026-01-01 10:30'
journalctl -p err -b --no-pager
tail -f /var/log/myapp/error.log
grep -n 'timeout\|refused' /var/log/myapp/error.log | tail
```

Saat menelusuri insiden, tuliskan garis waktu singkat: kapan masalah mulai, perubahan apa yang terjadi sebelumnya, apa yang terlihat di log, dan apa yang sudah dicoba. Ini mencegah pengulangan pemeriksaan yang sama.

## Urutan troubleshooting layanan

Gunakan urutan dari lapisan bawah ke atas agar tidak melompat ke kesimpulan. Sesuaikan dengan gejala, tetapi jangan acak.

1. Kesehatan host: apakah mesin hidup, jam benar, beban masuk akal? Periksa `uptime`, `free -h`, `df -h`, `df -i`.
2. Layanan: apakah unit aktif atau gagal? `systemctl status <unit>`, `journalctl -u <unit> -n 100`. Baca alasan keluar sebelum restart.
3. Konfigurasi: apakah konfigurasi valid? Banyak layanan menyediakan uji sintaks seperti `nginx -t` atau `sshd -t`. Validasi sebelum reload.
4. Port dan proses: apakah proses berjalan dan port mendengarkan? `ss -tulpn`, `pgrep -a`.
5. Jaringan: resolusi nama, rute, dan firewall dibahas di bab sebelumnya. Uji dari dalam host dengan `curl localhost` sebelum menguji dari luar.
6. Dependensi: basis data, cache, atau layanan lain yang dibutuhkan aplikasi. Periksa log dan status dependensi, bukan hanya aplikasi utama.

Setelah menemukan penyebab, baru pilih tindakan: restart, perbaiki konfigurasi, tambah ruang, atau rollback. Restart tanpa memahami penyebab sering hanya menunda masalah. Jika harus restart untuk pemulihan, simpan log dan catat kejadian untuk analisis setelah layanan kembali.

## Pola runbook

Runbook adalah catatan operasional yang menjawab: apa gejalanya, bagaimana memverifikasi, perintah apa yang aman dijalankan, kriteria berhasil, dan kapan harus eskalasi. Tulis untuk rekan yang belum mengenal layanan tersebut. Sertakan path file, nama unit, dan perintah persisnya, bukan hanya deskripsi umum.

Setiap runbook sebaiknya memiliki langkah verifikasi di akhir. Contoh: "restart layanan, cek `systemctl is-active`, kirim request ke endpoint health, pantau log selama lima menit." Tanpa verifikasi, operator tidak tahu apakah tindakan berhasil atau memperparah keadaan.

## Latihan singkat

Buat skrip yang memeriksa ruang disk, ruang inode, status satu unit systemd, dan endpoint health, mencetak ringkasan, lalu keluar dengan kode gagal bila salah satu melewati ambang. Uji dengan unit yang sengaja dihentikan dan direktori sementara yang penuh, lalu pastikan pesan error dan kode keluarnya benar. Skrip kecil ini mempraktikkan strict mode, exit code, log, dan urutan diagnosis sekaligus.
