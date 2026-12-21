# Guided Exercise 03: Menjelajah Shell

Latihan ini melatih fitur shell yang mempercepat pekerjaan sehari-hari: riwayat, completion, alias, globbing, variabel, pipa, dan redirect. Semua file dibuat di satu direktori latihan.

## Tujuan dan persiapan

Kerjakan latihan di VM lab dengan akses konsol. Setelah latihan, Anda dapat memakai riwayat dan Tab, membaca hasil globbing sebelum menghapus, membuat alias sesi sementara, memakai variabel dengan kutipan yang benar, serta mengalihkan stdout dan stderr. Siapkan shell bash sebagai user biasa. Buat direktori kerja:

```bash
mkdir -p ~/latihan-shell
cd ~/latihan-shell
pwd
```

Pastikan `pwd` menunjuk ke `~/latihan-shell`. Jangan menjalankan perintah latihan dari direktori lain.

## Langkah 1: riwayat dan completion

Jalankan perintah aman, lalu periksa riwayat:

```bash
uname -r
history | tail -5
```

Tekan `Ctrl+R`, ketik `uname`, lalu Enter untuk mengulang perintah dari riwayat. Selanjutnya ketik `cat /etc/os-rel` dan tekan Tab; shell melengkapi namanya menjadi `/etc/os-release`. Jika ada beberapa pilihan, tekan Tab dua kali untuk melihat daftar. Tekan Ctrl+C untuk membatalkan baris yang belum dijalankan.

## Langkah 2: globbing dan alias

Buat beberapa file, lalu lihat ekspansi pola sebelum dipakai:

```bash
touch f1.txt f2.txt laporan-{jan,feb,mar}.txt
printf '%s\n' f?.txt
printf '%s\n' laporan-???.txt
```

Hasil pertama menampilkan `f1.txt` dan `f2.txt`; hasil kedua menampilkan tiga file laporan. Tanda `?` cocok dengan satu karakter, sedangkan `{jan,feb,mar}` membuat tiga nama. Buat alias sesi sementara dan uji:

```bash
alias ll='ls -la'
ll
unalias ll
type ll
```

`alias` hanya berlaku di shell interaktif saat ini dan hilang saat shell ditutup. Setelah `unalias`, `type ll` tidak lagi menemukan alias.

## Langkah 3: variabel, pipa, dan redirect

Uji kutipan dan variabel:

```bash
LAB="RHEL 9"
LEVEL=9
echo "$LAB"
echo '$LAB'
export LAB_DIR="$PWD"
env | grep '^LAB_DIR='
```

Kutip ganda memperluas `LAB`; kutip tunggal mencetak teks apa adanya. `export` membuat `LAB_DIR` diwariskan ke proses anak.

Selanjutnya uji pipa dan pengalihan:

```bash
printf 'b\na\nc\n' | sort > urut.txt
cat urut.txt
ls f?.txt | wc -l
ls /etc/os-release /tidak-ada 2> error.log
cat error.log
printf 'baris 1\n' > log.txt
printf 'baris 2\n' >> log.txt
cat log.txt
```

`urut.txt` harus berisi `a`, `b`, `c` berurutan. `wc -l` mencetak `2`. `error.log` mencatat keluhan untuk `/tidak-ada`, sedangkan stdout `ls` tetap tampil. `log.txt` berisi dua baris karena `>` menimpa dan `>>` menambahkan.

Contoh output (nilai dapat berbeda):

```text
a
b
c
2
baris 1
baris 2
```

Ekspansi glob dan variabel dijelaskan lebih rinci di [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell). Teknik pengalihan dan status perintah dibahas di [Exit Code, Operator, dan Alur Perintah](/system-administration/012-exit-code-dan-alur-perintah).

## Verifikasi dan troubleshooting

Pastikan hasil berikut benar:

```bash
test -s urut.txt && echo "urut.txt siap"
wc -l log.txt
head -n 3 error.log
```

Jika pola glob tidak berubah menjadi nama file, periksa apakah file benar-benar ada dan Anda berada di `~/latihan-shell`. Jika alias tidak dikenali di skrip, ingat bahwa alias non-interaktif mati kecuali diaktifkan; gunakan fungsi atau perintah langsung.

> [!CAUTION]
> Perintah `rm -r ~/latihan-shell` menghapus seluruh folder latihan tanpa tempat sampah. Pastikan path dan isinya sudah diperiksa sebelum menjalankannya.

Setelah selesai, kembali ke home dan hapus folder latihan hanya jika Anda sudah memeriksa isinya:

```bash
cd ~
ls ~/latihan-shell
rm -r ~/latihan-shell
```

Pelajaran terkait: [Login dan Dasar Shell](/system-administration/010-login-dan-shell-dasar), [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell), dan [Lab 03: Navigasi dan Variabel Shell](/system-administration/014-lab-03-otomasi-shell).
