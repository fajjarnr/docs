# Mencocokkan Nama File dengan Ekspansi Shell

Ketika Anda menekan `Enter` di prompt Bash, perintah belum langsung dijalankan. Shell lebih dulu mengolah baris itu melalui beberapa tahap ekspansi: mengganti pola dengan daftar nama file, mengganti variabel dengan nilainya, dan mengganti notasi khusus dengan teks lain. Memahami urutan ini penting karena perintah yang Anda tulis bukan selalu perintah yang akhirnya dijalankan.

## Lima ekspansi yang dilakukan Bash

Secara garis besar, Bash melakukan lima ekspansi utama:

- Brace expansion, yang membangkitkan beberapa string dari satu pola.
- Tilde expansion, yang mengganti `~` dengan path home directory.
- Variable expansion, yang mengganti nama variabel dengan nilai yang tersimpan.
- Command substitution, yang mengganti teks dengan keluaran sebuah perintah.
- Pathname expansion, yang memilih satu atau banyak file lewat pencocokan pola.

Pathname expansion dulu dikenal dengan sebutan globbing. Ia adalah cara paling praktis untuk menjalankan satu perintah yang menyasar banyak file sekaligus.

## Pathname expansion dan wildcard

Shell mengganti pola yang memakai metakarakter dengan daftar nama file yang cocok sebelum perintah berjalan. Perintah tidak pernah melihat tanda `*`-nya sendiri. Jika tidak ada yang cocok, shell meneruskan pola itu apa adanya sebagai argumen literal.

Metakarakter dan kelas pola yang sering dipakai:

| Pola | Arti |
| --- | --- |
| `*` | Sembarang string, termasuk nol karakter |
| `?` | Tepat satu karakter apa saja |
| `[abc…]` | Salah satu karakter di dalam himpunan |
| `[!abc…]` | Salah satu karakter yang tidak ada di dalam himpunan |
| `[^abc…]` | Salah satu karakter yang tidak ada di dalam himpunan |
| `[[:alpha:]]` | Salah satu huruf |
| `[[:lower:]]` | Salah satu huruf kecil |
| `[[:upper:]]` | Salah satu huruf besar |
| `[[:alnum:]]` | Huruf atau digit |
| `[[:punct:]]` | Karakter tercetak yang bukan spasi dan bukan alfanumerik |
| `[[:digit:]]` | Satu digit, 0 sampai 9 |
| `[[:space:]]` | Satu karakter spasi putih, bisa tab, newline, carriage return, form feed, atau spasi biasa |

Coba amati perilakunya pada sekumpulan nama file pendek:

```bash
mkdir -p ~/latihan-ekspansi
cd ~/latihan-ekspansi
touch able alfa baker bravo cast charlie delta dog easy echo
ls a*
ls *a*
ls [ac]*
ls ????
ls ?????
```

Pola `a*` mengambil `able` dan `alfa`, `*a*` mengambil semua nama yang memuat huruf `a`, sedangkan `[ac]*` mengambil nama yang diawali `a` atau `c`. Empat tanda tanya hanya cocok dengan nama empat karakter, lima tanda tanya hanya dengan nama lima karakter.

Pola wildcard tidak mencocokkan file tersembunyi yang diawali titik, dan `*` tidak menelusuri subdirektori. Untuk pencocokan rekursif lewat `**`, aktifkan dulu opsi `globstar`:

```bash
shopt -s globstar
echo /etc/systemd/**/*.conf | head
```

Pola `.*` perlu hati-hati karena pada Bash bisa menyertakan `.` dan `..`. Bila yang dimaksud hanya file tersembunyi, pakai `.[!.]*`.

## Brace expansion

Brace expansion berbeda dari wildcard: ia menghasilkan string tanpa memeriksa apakah file sudah ada. Polanya berupa daftar yang dipisahkan koma atau rentang dengan dua titik, dan boleh bersarang.

```bash
touch laporan-{jan,feb,mar}.txt
mkdir -p proyek/{bin,etc,logs}
echo file-{1..3}.txt
echo file-{a..c}.txt
echo file-{a,b}{1,2}.txt
echo file-{a{1,2},b,c}.txt
echo {Senin,Selasa,Rabu}.log
```

Hasil `file-{1..3}.txt` adalah `file-1.txt file-2.txt file-3.txt`, sedangkan `{m..p}` menghasilkan `m n o p`. Rentang juga bisa memakai langkah, misalnya `{1..9..2}`. Karena keluaran berupa nama, brace expansion cocok untuk membuat banyak file atau direktori sekaligus, seperti `mkdir -p proyek/{bin,etc,logs}`, dan sering dipasangkan dengan wildcard, misalnya `cp laporan-{jan,feb}.txt arsip/`.

## Tilde, variabel, dan substitusi perintah

Tilde `~` berarti home directory user saat ini. Jika diikuti nama user sebelum tanda slash, shell menerjemahkannya menjadi home directory user itu. Nama yang tidak dikenal dibiarkan apa adanya.

```bash
echo ~root
echo ~/latihan-ekspansi
echo ~namayangtidakada
```

Variabel adalah wadah bernilai di memori. Penugasannya memakai `NAMA_VARIABEL=nilai`, pembacaannya memakai `$NAMA_VARIABEL`. Nama variabel hanya boleh berisi huruf, angka, dan garis bawah, bersifat case-sensitive, serta tidak boleh diawali angka. Tanda kurung kurawal seperti `${NAMA_VARIABEL}` berguna ketika nama variabel bersebelahan dengan karakter lain.

```bash
PENGGUNA=operator
echo $PENGGUNA
echo ${PENGGUNA}
echo Repeat ${PENGGUNA}x
```

Substitusi perintah memakai `$(perintah)` dan mengganti bagian itu dengan keluaran perintah. Bentuk ini bisa bersarang. Bentuk lama memakai backtick, tetapi mudah tertukar dengan kutip tunggal dan tidak bisa bersarang, jadi sebaiknya dihindari.

```bash
echo Hari ini $(date +%A).
echo Jam $(date +%M) menit lebih $(date +%l%p).
```

## Melindungi argumen dari ekspansi

Backslash melindungi satu karakter berikutnya agar tidak mengalami ekspansi. Untuk rentang teks yang lebih panjang, pakai kutip tunggal atau kutip ganda. Kutip tunggal mematikan semua ekspansi. Kutip ganda mematikan sebagian besar ekspansi: wildcard dan brace tidak diproses, tetapi `$variabel` dan `$(perintah)` tetap berjalan.

```bash
echo Nilai $HOME adalah direktori home Anda.
echo Nilai \$HOME adalah direktori home Anda.
echo "laporan-*.txt"
echo 'file-{1..3}.txt'
```

Karakter yang masih berlaku di dalam kutip ganda adalah dollar, backslash, backtick, dan tanda seru. Kutip tunggal menerapkan semua teks di dalamnya secara harfiah. Berhati-hatilah membedakan kutip tunggal dan backtick, karena salah ketik keduanya menghasilkan perilaku shell yang tidak terduga.

## Menguji ekspansi sebelum perintah destruktif

Ekspansi terjadi tanpa konfirmasi, jadi perintah seperti `rm` dengan wildcard bisa menghapus lebih banyak dari yang dimaksud. Tampilkan dulu hasilnya:

```bash
echo rm ~/latihan-ekspansi/*.txt
printf '%s\n' ~/latihan-ekspansi/laporan-*
```

Jika tidak ada file yang cocok, Bash meneruskan pola apa adanya, sehingga `rm *.tmp` gagal dengan pesan `No such file or directory`. Itu lebih aman daripada menghapus file yang tidak diinginkan, tetapi tetap periksa pola Anda.

```bash
mkdir -p ~/latihan-ekspansi
cd ~/latihan-ekspansi
touch laporan-jan.txt laporan-feb.txt laporan-mar.txt data-1.csv data-2.csv
echo laporan-*.txt
ls data-[12].csv
ls /etc/*.conf | head
```

Contoh output (urutan dapat berbeda tergantung locale):

```text
laporan-feb.txt laporan-jan.txt laporan-mar.txt
```

> [!CAUTION]
> Jangan pernah menjalankan `rm -r *` atau `rm -rf *` di direktori yang belum Anda periksa. Selalu uji ekspansi dengan `echo` atau `printf` terlebih dahulu.

Bahan bacaan tambahan ada di halaman manual `bash (1)`, `cd (1)`, `glob (7)`, `isalpha (3)`, `ls (1)`, `path_resolution (7)`, dan `pwd (1)`.

## Checklist

- [ ] Memahami bahwa ekspansi terjadi sebelum perintah dijalankan.
- [ ] Menyebutkan kelima ekspansi utama Bash.
- [ ] Membedakan `*`, `?`, `[!…]`, dan kelas `[[:digit:]]`.
- [ ] Memakai brace expansion untuk membuat banyak nama sekaligus.
- [ ] Menjelaskan tilde expansion, variable expansion, dan command substitution.
- [ ] Menguji ekspansi dengan `echo` sebelum menjalankan `rm`.
- [ ] Mengutip pola saat ingin teks ditampilkan apa adanya.

Pelajaran terkait: [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Lab: Mengelola File dari Command Line](/system-administration/024-lab-mengelola-file-dari-command-line).
