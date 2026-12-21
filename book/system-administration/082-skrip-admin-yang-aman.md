# Membuat Skrip Admin yang Aman

Skrip yang berjalan di laptop pribadi boleh ceroboh. Skrip yang dijalankan sebagai root, dijadwalkan cron, atau dipakai tim lain harus menangani argumen salah, kegagalan sebagian, dan pembersihan dengan benar. Pelajaran ini melanjutkan dasar Bash di RHEL 9 dengan fokus pada keamanan operasional, bukan fitur bahasa yang rumit.

## Argumen, usage, dan validasi

Skrip admin sebaiknya menolak dipanggil tanpa argumen yang benar. Untuk opsi pendek, `getopts` cukup dan tersedia di Bash tanpa dependensi:

```bash
#!/bin/bash
set -euo pipefail

usage() {
  echo "Pakai: $0 [-n] -d DIR" >&2
  echo "  -n  dry-run, tampilkan rencana tanpa menghapus" >&2
  echo "  -d  direktori target (wajib)" >&2
  exit 2
}

dry_run=0
target=""
while getopts ":nd:" opt; do
  case "$opt" in
    n) dry_run=1 ;;
    d) target="$OPTARG" ;;
    *) usage ;;
  esac
done

[[ -n "$target" ]] || usage
[[ -d "$target" ]] || { echo "Direktori tidak ada: $target" >&2; exit 1; }
```

Pola ini memberi exit code 2 untuk pemakaian salah dan 1 untuk kondisi sistem yang tidak sesuai. Pisahkan keduanya agar penjadwal atau skrip pemanggil bisa membedakan kesalahan operator dari kegagalan lingkungan.

## Dry-run, logging, dan exit code

Aksi destruktif wajib bisa diuji tanpa efek. Bangun perintah dalam mode dry-run, lalu jalankan perintah sebenarnya hanya jika flag tidak aktif:

```bash
log() {
  printf '%s %s\n' "$(date '+%F %T')" "$*" | tee -a /var/log/cleanup-admin.log
}

if (( dry_run )); then
  log "DRY-RUN hapus file lebih dari 7 hari di $target"
  find "$target" -type f -mtime +7 -print
  exit 0
fi

log "Mulai pembersihan $target"
find "$target" -type f -mtime +7 -delete
log "Selesai pembersihan $target"
```

Log ke file dengan stempel waktu, dan tampilkan ringkasan ke stdout agar terlihat di terminal atau journald. Tetapkan exit code dengan konsisten: 0 sukses, 1 kegagalan operasional, 2 argumen salah. Jangan menelan error dengan `|| true` kecuali kegagalan itu memang diharapkan dan dicatat.

> [!CAUTION]
> `find ... -delete` di skrip ini menghapus file secara permanen. Pastikan `$target` sudah tervalidasi, tidak menunjuk direktori sistem, dan mode `-n` sudah diuji sebelum skrip dijalankan sebagai root.

> [!TIP]
> Uji skrip dengan `bash -n`, argumen salah, dan direktori tiruan di `/tmp` sebelum dipasang ke jadwal. Bila tersedia, jalankan `shellcheck` untuk menangkap kesalahan kutip dan variabel.

## Trap untuk pembersihan

Jika skrip membuat file sementara, lock, atau mengubah state, gunakan `trap` agar pembersihan berjalan baik saat sukses maupun saat dihentikan. `EXIT` menangkap keluar normal dan `ERR`, `INT`, `TERM` bisa ditangani terpisah:

```bash
tmpdir=$(mktemp -d)
lockfile=/run/cleanup-admin.lock

cleanup() {
  rc=$?
  rm -rf "$tmpdir"
  rm -f "$lockfile"
  exit "$rc"
}
trap cleanup EXIT
trap 'echo "Dihentikan sinyal" >&2; exit 130' INT TERM

exec 9>"$lockfile"
flock -n 9 || { echo "Skrip lain sedang berjalan" >&2; exit 1; }
```

`flock` pada file descriptor 9 mencegah dua eksekusi bersamaan, misalnya saat cron berikutnya mulai sebelum eksekusi sebelumnya selesai. Simpan `rc=$?` paling awal di fungsi cleanup agar exit code asli tidak tertimpa perintah `rm`.

## Menguji sebelum dipakai di produksi

Uji skrip dalam tiga lapisan: cek sintaks, uji argumen salah, lalu uji pada data tiruan. Lapisan pertama murah dan menangkap banyak salah ketik:

```bash
bash -n /usr/local/bin/cleanup-admin.sh
/usr/local/bin/cleanup-admin.sh
/usr/local/bin/cleanup-admin.sh -d /tmp/tidak-ada
/usr/local/bin/cleanup-admin.sh -n -d /tmp/uji-cleanup
```

Baris kedua harus menampilkan usage dengan exit 2, baris ketiga exit 1, dan baris keempat hanya menampilkan daftar tanpa menghapus. Buat `/tmp/uji-cleanup` berisi beberapa file dengan `touch -d '10 days ago'` untuk menguji batas umur. Jangan pernah menguji pertama kali pada direktori berisi data nyata. Setelah lulus, periksa izin kepemilikan skrip: milik root, tidak bisa ditulis grup atau other (`chmod 750`), dan path absolut dijadwal.

## Contoh output

Mode dry-run dan validasi argumen:

Contoh output (nilai dapat berbeda):

```text
$ /usr/local/bin/cleanup-admin.sh -n -d /tmp/uji-cleanup
2026-12-20 10:14:03 DRY-RUN hapus file lebih dari 7 hari di /tmp/uji-cleanup
/tmp/uji-cleanup/lama.tmp
$ echo $?
0
$ /usr/local/bin/cleanup-admin.sh
Pakai: /usr/local/bin/cleanup-admin.sh [-n] -d DIR
$ echo $?
2
```

Pola ini dilatih di [Guided Exercise 17: Menulis Skrip Pemeriksaan](/system-administration/083-guided-exercise-17-bash) dan [Lab 17: Skrip Laporan Kesehatan](/system-administration/084-lab-17-otomasi-laporan). Agar skrip aman saat dijadwalkan sebagai root, baca [Memantau dan Mengamankan Tugas Terjadwal](/system-administration/087-monitoring-tugas-terjadwal).

## Ringkasan

Skrip admin yang aman memvalidasi argumen dengan `getopts` dan usage yang jelas, menyediakan dry-run, mencatat log, memakai `trap` dan `flock` untuk pembersihan serta pencegahan tumpang tindih, dan memisahkan exit code pemakaian salah dari kegagalan sistem. Uji dengan `bash -n`, argumen salah, dan data tiruan sebelum menjalankannya sebagai root atau lewat jadwal.

Pelajaran terkait: [Guided Exercise 17: Menulis Skrip Pemeriksaan](/system-administration/083-guided-exercise-17-bash), [Lab 17: Skrip Laporan Kesehatan](/system-administration/084-lab-17-otomasi-laporan), dan [Memantau dan Mengamankan Tugas Terjadwal](/system-administration/087-monitoring-tugas-terjadwal).
