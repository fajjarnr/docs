# Exit Code, Operator, dan Alur Perintah

Shell tidak hanya menjalankan perintah satu per satu. Setiap perintah mengembalikan status, dan status itu bisa menentukan perintah berikutnya. Memahami alur ini membuat skrip berhenti saat gagal dan membuat pemeriksaan otomatis lebih dapat dipercaya.

## Exit code dan `$?`

Setiap proses mengembalikan kode keluar antara 0 dan 255. Kode 0 berarti berhasil; kode bukan nol berarti ada masalah atau hasil tertentu, misalnya `grep` tidak menemukan pola. Variabel `$?` menyimpan kode perintah terakhir yang selesai.

```bash
true; echo $?
false; echo $?
ls /etc/hosts >/dev/null; echo $?
ls /tidak-ada 2>/dev/null; echo $?
```

Hasilnya berturut-turut `0`, `1`, `0`, dan kode bukan nol dari `ls`. Contoh output (nilai dapat berbeda):

```text
0
1
0
2
```

Perintah `echo` berikutnya akan mengubah `$?`, jadi baca nilainya tepat setelah perintah yang ingin diperiksa. Kode `127` biasanya berarti perintah tidak ditemukan, `126` berarti file ada tetapi tidak dapat dieksekusi, dan `130` umumnya muncul setelah proses dihentikan dengan Ctrl+C. Konsep prompt dan sintaks dasar dibahas di [Login dan Dasar Shell](/system-administration/010-login-dan-shell-dasar), sedangkan navigasi dan variabel dibahas di [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell).

Jangan menganggap semua kode bukan nol sebagai kerusakan. `grep -q root /etc/passwd` mengembalikan 0 jika pola ditemukan dan 1 jika tidak ditemukan. Pola ini dipakai di dalam percabangan, bukan untuk menandai sistem rusak.

## Operator alur: `&&`, `||`, dan `;`

Tanda `;` memisahkan perintah tanpa syarat. `&&` menjalankan perintah kanan hanya jika perintah kiri berhasil. `||` menjalankan perintah kanan hanya jika perintah kiri gagal.

```bash
test -f /etc/hosts && echo "hosts ada"
test -f /etc/tidak-ada || echo "hosts tidak ada"
systemctl is-active sshd || echo "sshd tidak aktif"
pwd ; hostname
```

Gunakan `&&` untuk rangkaian yang bergantung pada langkah sebelumnya, misalnya membuat direktori lalu masuk ke dalamnya. Gunakan `||` untuk pesan kegagalan atau tindakan cadangan. Keduanya dievaluasi dari kiri ke kanan; jangan menumpuk terlalu banyak operator dalam satu baris karena alurnya sulit dibaca.

## Pipa dan command substitution

Pipa `|` mengirim stdout perintah kiri ke stdin perintah kanan. Secara default, status pipeline adalah status perintah terakhir.

```bash
false | true; echo $?
set -o pipefail
false | true; echo $?
```

Baris pertama mencetak `0` karena `true` berhasil. Setelah `pipefail` aktif, pipeline dianggap gagal jika salah satu perintah gagal, sehingga baris ketiga mencetak `1`. Pasang `pipefail` di skrip yang memakai pipeline penting.

Command substitution menjalankan perintah dan mengganti posisinya dengan output:

```bash
host=$(hostname)
tanggal=$(date +%F)
printf 'Host %s pada %s\n' "$host" "$tanggal"
```

Gunakan bentuk `$(...)`, bukan backtick, karena lebih mudah dibaca dan bisa bersarang. Hasil substitution diperlakukan sebagai teks; baris baru di akhir biasanya dibuang.

> [!TIP]
> Pasang `set -o pipefail` di skrip yang memakai pipeline penting. Tanpa opsi itu, kegagalan perintah kiri dapat tertutup oleh keberhasilan perintah kanan.

## Kutipan dan membaca pesan kesalahan

Kutip ganda memperluas variabel, sedangkan kutip tunggal membuat isinya literal. Variabel tanpa kutip dapat terpecah pada spasi dan terkena globbing.

```bash
nama="laporan akhir.txt"
echo "$nama"
echo '$nama'
```

Pesan `command not found` berarti shell tidak menemukan nama perintah; periksa ejaan dengan `type <nama-perintah>` dan lihat `PATH`. `No such file or directory` biasanya menunjuk path yang salah atau direktori kerja berbeda. `Permission denied` berarti izin file atau direktori tidak cukup. Untuk melihat alur skrip yang rumit, jalankan `bash -x skrip.sh` dan periksa baris yang gagal.

## Checklist

- [ ] `$?` dibaca segera setelah perintah dan nilai bukan nol ditangani.
- [ ] `&&` dan `||` dipakai hanya untuk alur yang bergantung pada hasil.
- [ ] Skrip penting memakai `set -o pipefail`.
- [ ] Variabel dikutip dan command substitution memakai bentuk `$(...)`.

Pelajaran terkait: [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell), [Guided Exercise 03: Menjelajah Shell](/system-administration/013-guided-exercise-03-shell), dan [Lab 03: Navigasi dan Variabel Shell](/system-administration/014-lab-03-otomasi-shell).
