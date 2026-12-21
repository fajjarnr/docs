# Loop dan Kondisi dalam Skrip

Skrip yang berguna perlu memeriksa kondisi, mengulang pemeriksaan untuk banyak layanan, membaca daftar dari file, dan memilih tindakan berdasarkan argumen. Pelajaran ini membahas `if`, `for`, `while`, `until`, dan `case` dengan kebiasaan aman di RHEL 9.

## Keputusan dengan if

`if` di shell mengevaluasi exit code perintah, bukan nilai boolean. Operator `[[ ... ]]` lebih aman daripada `[ ... ]` karena tidak mengalami word splitting dan mendukung pencocokan pola:

```bash
if [[ -f /etc/ssh/sshd_config ]]; then
  echo "konfigurasi SSH ada"
elif [[ -d /etc/ssh ]]; then
  echo "direktori ada tetapi file utama tidak ditemukan"
else
  echo "direktori SSH tidak ada" >&2
  exit 1
fi
```

Operator yang sering dipakai: `-f` file biasa, `-d` direktori, `-e` path ada, `-z` string kosong, `-n` string tidak kosong, `==` untuk string, dan `-eq`, `-ne`, `-gt`, `-lt` untuk angka di `(( ... ))`. Tanda `!` membalik kondisi, sedangkan `&&` dan `||` menggabungkan perintah.

## Perulangan for

`for` mengulang daftar kata. Untuk file, gunakan pola glob dan lindungi kasus tidak ada file yang cocok:

```bash
for f in /etc/*.conf; do
  [[ -e "$f" ]] || continue
  printf '%s: %s baris\n' "$(basename "$f")" "$(wc -l < "$f")"
done
```

Bentuk C-style cocok untuk hitungan:

```bash
for ((i = 1; i <= 3; i++)); do
  echo "Putaran $i"
done
```

Hindari `for f in $(ls)` karena nama berspasi akan terpecah. Untuk argumen skrip, gunakan `for arg in "$@"`.

## Perulangan while dan until

`while` berjalan selama kondisi benar, sedangkan `until` berjalan sampai kondisi benar. Pola paling berguna adalah membaca file baris demi baris:

```bash
while IFS= read -r user; do
  id "$user" >/dev/null 2>&1 || echo "Tidak ada user: $user"
done < /root/daftar-user.txt
```

`IFS=` menjaga spasi di awal dan akhir baris; `-r` mencegah backslash diproses sebagai escape. Jika data berasal dari proses lain, ingat bahwa pipe menjalankan `while` di subshell sehingga perubahan variabel hilang setelah loop; gunakan proses substitution `< <(...)` agar loop berjalan di shell saat ini:

```bash
total=0
while IFS= read -r line; do
  total=$((total + 1))
done < /etc/passwd
```

Hindari `((total++))` di bawah `set -e`; ketika nilai lama `0`, ekspresi aritmetika itu mengembalikan exit code 1 dan dapat menghentikan skrip. Bentuk `total=$((total + 1))` selalu mengembalikan 0.

## Percabangan case

`case` memilih cabang berdasarkan pola string dan lebih rapi daripada banyak `if`:

```bash
case "${1:-}" in
  start|stop|restart|status)
    systemctl "$1" sshd
    ;;
  "")
    echo "Pakai: $0 start|stop|restart|status" >&2
    exit 2
    ;;
  *)
    echo "Aksi tidak dikenal: $1" >&2
    exit 2
    ;;
esac
```

## Contoh: memeriksa beberapa layanan

Gabungkan `for`, `if`, dan penghitung kegagalan:

```bash
#!/bin/bash
set -euo pipefail

gagal=0
for svc in "$@"; do
  if systemctl is-active --quiet "$svc"; then
    printf 'AKTIF   %s\n' "$svc"
  else
    printf 'MATI    %s\n' "$svc"
    gagal=$((gagal + 1))
  fi
done

printf 'Total gagal: %d\n' "$gagal"
(( gagal == 0 )) || exit 1
```

Contoh output (nilai dapat berbeda):

```text
$ ./cek-layanan.sh sshd crond httpd
AKTIF   sshd
AKTIF   crond
MATI    httpd
Total gagal: 1
$ echo $?
1
```

> [!TIP]
> Untuk menguji cabang kegagalan, gunakan nama layanan yang tidak ada atau file tiruan; jangan menghentikan layanan penting.

## Checklist

- [ ] Saya memakai `[[ ... ]]` untuk kondisi file dan string serta `(( ... ))` untuk angka.
- [ ] Loop file memakai glob atau `"$@"`, bukan hasil `$(ls)`.
- [ ] Pembacaan file memakai `while IFS= read -r` dan proses substitution bila variabel harus bertahan.
- [ ] Penghitung memakai `total=$((total + 1))` agar aman dengan `set -e`.
- [ ] Setiap cabang error mencetak pesan ke stderr dan mengembalikan exit code yang sesuai.

Pelajaran terkait: [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), [Guided Exercise: Loop dan Kondisi](/system-administration/128-guided-exercise-loop-dan-kondisi), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
