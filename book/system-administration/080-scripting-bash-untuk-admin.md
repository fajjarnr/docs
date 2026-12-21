# Scripting Bash untuk Admin

Pekerjaan admin sering berulang: memeriksa layanan, menyalin berkas, mengumpulkan log. Mengetik perintah yang sama berulang kali lambat dan rawan salah ketik. Skrip Bash kecil mengubah urutan perintah menjadi alat yang bisa dijalankan ulang dan diperiksa hasilnya. Lesson ini membahas dasar skrip yang aman di RHEL 9.

## Kerangka skrip yang aman

Skrip dimulai dengan shebang dan sebaiknya menyebut shell secara eksplisit. Di RHEL 9, `/bin/bash` adalah pilihan umum:

```bash
#!/bin/bash
set -euo pipefail

LOG_DIR=/var/log/backup
mkdir -p "$LOG_DIR"
```

`set -e` menghentikan skrip saat perintah gagal, `set -u` menganggap variabel kosong sebagai error, dan `set -o pipefail` membuat pipeline gagal jika salah satu perintahnya gagal. Tanpa ini, skrip bisa lanjut diam-diam setelah `cp` atau `rsync` gagal.

Selalu kutip variabel saat dipakai, misalnya `"$LOG_DIR"`, agar spasi atau karakter khusus tidak memecah argumen. Beri nama berkas dengan akhiran `.sh`, jadikan executable dengan `chmod +x`, dan simpan skrip yang dipakai berulang di `/usr/local/bin/` dengan nama yang jelas.

## Variabel dan exit code

Gunakan huruf besar untuk konstanta dan kurung kurawal saat nama variabel ambigu:

```bash
HOST="${HOSTNAME:-$(hostname -s)}"
COUNT=$(ls -1 /var/log/*.log | wc -l)
echo "Host $HOST punya $COUNT file log"
```

`$(...)` adalah command substitution; hindari backtick karena sulit dibaca dan bersarang. Nilai default dengan `${VAR:-default}` berguna untuk argumen opsional.

Setiap perintah mengembalikan exit code. Nilai `0` berarti sukses, selain itu gagal. Periksa dengan `$?`, dan jadikan penentu alur di skrip:

```bash
if ! systemctl is-active --quiet sshd; then
  echo "sshd tidak berjalan" >&2
  exit 1
fi
```

Ingat bahwa `$?` hanya berlaku untuk perintah terakhir. Simpan ke variabel jika perlu dipakai setelah perintah lain.

## Kontrol alur: if, loop, dan case

`if` di shell memakai exit code, bukan nilai boolean. Operator `[[ ... ]]` lebih aman daripada `[ ]` untuk perbandingan string dan pola:

```bash
if [[ -f /etc/ssh/sshd_config ]]; then
  echo "konfigurasi ada"
fi

for f in /var/log/*.log; do
  [[ -e "$f" ]] || continue
  echo "Memeriksa $f"
done
```

Loop `for` pada glob tetap menjalankan badan loop meskipun tidak ada berkas yang cocok, kecuali dicegah dengan pemeriksaan `-e`. Untuk membaca berkas baris demi baris, pakai `while IFS= read -r`:

```bash
while IFS= read -r user; do
  id "$user" >/dev/null 2>&1 || echo "Tidak ada: $user"
done < /root/users.txt
```

`case` cocok untuk memilih aksi berdasarkan argumen:

```bash
case "${1:-}" in
  start|stop|restart) systemctl "$1" nginx ;;
  *) echo "Pakai: $0 start|stop|restart" >&2; exit 2 ;;
esac
```

## Fungsi

Fungsi mengelompokkan logika yang dipakai berulang. Argumen diakses dengan `$1`, `$2`, dan seterusnya:

```bash
log() {
  printf '%s %s\n' "$(date +%F\ %T)" "$*" >> /var/log/mytask.log
}
log "Mulai sinkronisasi"
```

Fungsi membuat skrip lebih mudah dibaca dan diuji. Panggil fungsi di akhir skrip atau di dalam `main` agar urutan eksekusi jelas.

## Ringkasan

Mulai setiap skrip dengan shebang dan `set -euo pipefail`, kutip semua variabel, dan periksa exit code sebelum melanjutkan. Gunakan `if`, loop, `case`, dan fungsi untuk alur yang jelas. Selalu uji skrip secara manual dengan data aman sebelum dipakai di jadwal atau produksi.
