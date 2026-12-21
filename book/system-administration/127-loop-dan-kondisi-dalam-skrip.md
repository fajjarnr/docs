# Loop dan Kondisi dalam Skrip

Tugas administrator sering berulang dengan dua cara. Ada perintah yang dijalankan berkali-kali pada satu sasaran, misalnya memeriksa sebuah proses setiap menit selama sepuluh menit sampai selesai. Ada pula perintah yang dijalankan sekali pada banyak sasaran, seperti mencadangkan sejumlah database dalam satu mesin. Perulangan `for` menangani pola kedua, sementara struktur `if` memberi skrip kemampuan memilih tindakan.

## Perulangan for

Bentuk dasarnya sederhana:

```bash
for VARIABLE in LIST; do
  COMMAND "$VARIABLE"
done
```

Loop memproses setiap string dalam `LIST`, menyimpannya sementara ke `VARIABLE`, menjalankan blok perintah, lalu berpindah ke string berikutnya sampai daftar habis. Nama variabel bebas dipilih. Daftar yang diproses boleh berasal dari teks yang ditulis langsung, perluasan shell seperti variabel, brace, atau pola nama file, maupun substitusi perintah.

```console
[user@host ~]$ for HOST in host1 host2 host3; do echo $HOST; done
host1
host2
host3
[user@host ~]$ for HOST in host{1..3}; do echo $HOST; done
host1
host2
host3
[user@host ~]$ for FILE in file{a..c}; do ls $FILE; done
filea
fileb
filec
[user@host ~]$ for EVEN in $(seq 2 2 10); do echo "$EVEN"; done
2
4
6
8
10
```

Substitusi perintah juga bisa menjadi daftar. Contoh berikut menampilkan waktu pemasangan setiap paket kernel yang terpasang:

```console
[user@host ~]$ for PACKAGE in $(rpm -qa | grep kernel); \
> do echo "$PACKAGE dipasang pada \
> $(date -d @$(rpm -q --qf "%{INSTALLTIME}\n" $PACKAGE))"; done
kernel-core-5.14.0-70.2.1.el9_0.x86_64 dipasang pada Thu Mar 24 10:52:46 PM EDT 2022
kernel-5.14.0-70.2.1.el9_0.x86_64 dipasang pada Thu Mar 24 10:53:04 PM EDT 2022
```

Hindari `for f in $(ls)` karena nama file berspasi akan terpecah. Untuk berkas pakai pola glob dan lindungi kasus ketika tidak ada yang cocok; untuk argumen skrip pakai `for arg in "$@"`:

```bash
for f in /etc/*.conf; do
  [[ -e "$f" ]] || continue
  printf '%s: %s baris\n' "$(basename "$f")" "$(wc -l < "$f")"
done
```

Bentuk bergaya C cocok untuk hitungan:

```bash
for ((i = 1; i <= 3; i++)); do
  echo "Putaran $i"
done
```

## Exit code skrip

Saat selesai, proses skrip menyerahkan kontrol kembali ke proses induk. Skrip juga boleh berhenti lebih awal, misalnya saat menemukan kondisi error, dengan perintah `exit`. Argumen opsionalnya berupa bilangan bulat antara `0` dan `255` yang menjadi exit code. Nilai `0` berarti selesai tanpa error; nilai bukan nol menandakan kegagalan. Penulis skrip menentukan makna tiap kode, sebaiknya dengan nilai berbeda untuk tiap kondisi error agar mudah dibedakan.

```console
[user@host bin]$ cat hello
#!/usr/bin/bash
echo "Hello, world"
exit 0
[user@host bin]$ ./hello
Hello, world
[user@host bin]$ echo $?
0
```

Variabel `$?` menyimpan exit code perintah terakhir yang selesai. Bila `exit` dipanggil tanpa argumen, skrip mengembalikan exit code perintah terakhir yang dijalankan di dalamnya.

## Operator tes

Sebelum memakai masukan, skrip sebaiknya memeriksanya. Masukan yang perlu diverifikasi mencakup argumen baris perintah, masukan pengguna, hasil substitusi perintah, perluasan variabel, dan perluasan nama file. Perintah `test` melakukan pemeriksaan ini dan mengembalikan exit code `0` saat berhasil serta nilai bukan nol saat ada kondisi yang tidak terpenuhi:

```console
[user@host ~]$ test 1 -gt 0 ; echo $?
0
[user@host ~]$ test 0 -gt 1 ; echo $?
1
```

Ada dua bentuk sintaks, `[ <EKSPRESI> ]` dan bentuk perluasan `[[ <EKSPRESI> ]]`. Bentuk kedua mendukung pencocokan pola nama file dan ekspresi reguler, sehingga dalam kebanyakan kasus lebih baik dipakai. Spasi di dalam tanda kurung wajib, karena shell memotong perintah menjadi kata berdasarkan spasi dan metakarakter; tanda `[` sendiri adalah alias bawaan untuk perintah `test`.

Operator perbandingan angka mencakup `-gt` (lebih besar), `-ge` (lebih besar atau sama), `-lt` (lebih kecil), `-le` (lebih kecil atau sama), `-eq` (sama), dan `-ne` (tidak sama):

```console
[user@host ~]$ [[ 8 -gt 2 ]]; echo $?
0
[user@host ~]$ [[ 2 -ge 2 ]]; echo $?
0
[user@host ~]$ [[ 2 -lt 2 ]]; echo $?
1
[user@host ~]$ [[ 1 -ne 1 ]]; echo $?
1
```

Untuk string, gunakan `=` atau `==` untuk kesamaan, `!=` untuk ketidaksamaan, `-z` untuk string kosong, dan `-n` untuk string yang tidak kosong:

```console
[user@host ~]$ [[ abc = abc ]]; echo $?
0
[user@host ~]$ [[ abc != def ]]; echo $?
0
[user@host ~]$ STRING=''; [[ -z "$STRING" ]]; echo $?
0
[user@host ~]$ STRING='abc'; [[ -n "$STRING" ]]; echo $?
0
```

Tes file meliputi `-f` untuk file biasa, `-d` untuk direktori, `-e` untuk path yang ada, `-L` untuk tautan simbolik, dan `-r` untuk hak baca yang dimiliki pengguna. Tanda `!` membalik hasil tes, sementara `&&` dan `||` menggabungkan perintah. Daftar lengkap operator ada di halaman manual `test(1)`; `bash(1)` menjelaskan penggunaannya lebih rinci, dan `getopt(3)` membahas aturan pemotongan kata oleh shell.

## Struktur kondisi

Bentuk paling sederhana adalah `if/then`. Blok perintah dijalankan hanya jika kondisi terpenuhi dan ditutup dengan `fi`:

```bash
if <KONDISI>; then
  <PERINTAH>
fi
```

Bila cabang lain diperlukan saat kondisi gagal, tambahkan `else`. Untuk lebih dari satu kondisi, masukkan `elif`; kondisi diuji berurutan, cabang yang pertama benar dijalankan lalu sisa struktur dilewati, dan `else` dipakai bila tidak ada yang benar:

```bash
if <KONDISI>; then
  <PERINTAH>
elif <KONDISI>; then
  <PERINTAH>
else
  <PERINTAH>
fi
```

Contoh berikut menyalakan layanan `psacct` bila sedang tidak aktif:

```bash
systemctl is-active psacct > /dev/null 2>&1
if [[ $? -ne 0 ]]; then
  sudo systemctl start psacct
fi
```

Contoh dengan tiga cabang memilih klien database sesuai layanan yang aktif:

```bash
systemctl is-active mariadb > /dev/null 2>&1
MARIADB_ACTIVE=$?
sudo systemctl is-active postgresql > /dev/null 2>&1
POSTGRESQL_ACTIVE=$?

if [[ "$MARIADB_ACTIVE" -eq 0 ]]; then
  mysql
elif [[ "$POSTGRESQL_ACTIVE" -eq 0 ]]; then
  psql
else
  sqlite3
fi
```

## Perulangan while dan until

`while` berjalan selama kondisi benar, sedangkan `until` berjalan sampai kondisi menjadi benar. Pola yang paling sering dipakai adalah membaca file baris demi baris:

```bash
while IFS= read -r user; do
  id "$user" >/dev/null 2>&1 || echo "Tidak ada user: $user"
done < /root/daftar-user.txt
```

`IFS=` menjaga spasi di awal dan akhir baris, sedangkan `-r` mencegah backslash dibaca sebagai escape. Bila data berasal dari proses lain, perlu diingat bahwa pipe menjalankan `while` di subshell sehingga perubahan variabel hilang setelah loop. Proses substitution `< <(...)` membuat loop tetap berjalan di shell saat ini:

```bash
total=0
while IFS= read -r line; do
  total=$((total + 1))
done < /etc/passwd
```

Hindari `((total++))` di bawah `set -e`. Saat nilai lama adalah `0`, ekspresi aritmetika itu mengembalikan exit code `1` dan dapat menghentikan skrip; bentuk `total=$((total + 1))` selalu mengembalikan `0`.

## Percabangan case

`case` memilih cabang berdasarkan pola string dan lebih rapi daripada rentetan `if` panjang:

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

Contoh keluaran (nilai dapat berbeda):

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

- [ ] Loop `for` mengambil daftar dari argumen, brace, glob, atau substitusi perintah dan tidak memakai `$(ls)`.
- [ ] Exit code dipahami sebagai nilai `0` sampai `255`, dan `$?` dibaca segera setelah perintah.
- [ ] Operator tes angka, string, dan file dipilih tepat, dengan `[[ ... ]]` dan spasi di dalam tanda kurung.
- [ ] Kondisi `elif` diuji berurutan dan `else` menangkap kasus yang tersisa.
- [ ] Pembacaan file memakai `while IFS= read -r` dan proses substitution bila variabel harus bertahan.
- [ ] Penghitung memakai `total=$((total + 1))` agar aman dengan `set -e`.

Pelajaran terkait: [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), [Guided Exercise: Loop dan Kondisi](/system-administration/128-guided-exercise-loop-dan-kondisi), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
