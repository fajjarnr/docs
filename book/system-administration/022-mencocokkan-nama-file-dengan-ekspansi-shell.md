# Mencocokkan Nama File dengan Ekspansi Shell

Shell Bash tidak langsung menjalankan baris perintah yang Anda ketik. Sebelum perintah dijalankan, Bash melakukan ekspansi: mengubah pola, variabel, dan notasi khusus menjadi teks atau daftar nama file. Pelajaran ini membahas ekspansi nama file (globbing), brace expansion, dan cara memastikan hasilnya sesuai harapan.

## Ekspansi terjadi sebelum perintah berjalan

Saat Anda mengetik `ls laporan-*.txt`, Bash mengganti pola `laporan-*.txt` dengan semua nama file yang cocok di direktori saat ini, lalu menjalankan `ls` dengan daftar nama tersebut. Perintah `ls` tidak pernah melihat karakter `*`.

```bash
mkdir -p ~/latihan-ekspansi
cd ~/latihan-ekspansi
touch laporan-jan.txt laporan-feb.txt laporan-mar.txt data-1.csv data-2.csv
echo laporan-*.txt
```

Contoh output (urutan dapat berbeda tergantung locale):

```text
laporan-feb.txt laporan-jan.txt laporan-mar.txt
```

## Wildcard

Tiga pola wildcard yang paling sering dipakai:

- `*` cocok dengan nol atau lebih karakter, termasuk titik, tetapi tidak melewati `/`.
- `?` cocok dengan tepat satu karakter.
- `[...]` cocok dengan satu karakter dari himpunan, misalnya `[abc]` atau rentang `[0-9]`. Tanda `!` di awal menandakan negasi, misalnya `[!0-9]`.

```bash
ls laporan-?.txt
ls data-[12].csv
ls /etc/*.conf | head
```

Wildcard tidak mencocokkan file tersembunyi yang namanya diawali titik. Pola `*` juga tidak menelusuri subdirektori. Untuk pencocokan rekursif dengan `**`, aktifkan opsi `globstar` terlebih dahulu:

```bash
shopt -s globstar
echo /etc/systemd/**/*.conf | head
```

Hati-hati dengan pola `.*`: pada Bash, pola itu dapat memasukkan `.` dan `..`. Gunakan `.[!.]*` bila ingin menyebut file tersembunyi tanpa kedua entri tersebut.

## Brace expansion

Brace expansion menghasilkan beberapa string dari satu pola. Berbeda dari wildcard, brace expansion tidak memeriksa keberadaan file dan tetap menghasilkan nama meskipun filenya belum ada.

```bash
touch laporan-{jan,feb,mar}.txt
mkdir -p proyek/{bin,etc,logs}
echo file-{1..3}.txt
echo huruf-{a..c}.txt
```

Urutan `file-{1..3}.txt` menghasilkan `file-1.txt file-2.txt file-3.txt`. Rentang dengan langkah dapat ditulis `{1..9..2}`. Brace expansion sering dipakai bersama wildcard, misalnya `cp laporan-{jan,feb}.txt arsip/`.

## Menguji dan melindungi diri dari kesalahan

Perintah destruktif dengan wildcard berbahaya karena ekspansi terjadi tanpa konfirmasi. Tampilkan hasil ekspansi lebih dahulu:

```bash
echo rm ~/latihan-ekspansi/*.txt
printf '%s\n' ~/latihan-ekspansi/laporan-*
```

Jika tidak ada file yang cocok, Bash secara default meneruskan pola apa adanya, sehingga `rm *.tmp` akan gagal dengan pesan `No such file or directory`. Itu lebih aman daripada menghapus sesuatu yang tidak diinginkan, tetapi tetap periksa pola Anda.

> [!CAUTION]
> Jangan pernah menjalankan `rm -r *` atau `rm -rf *` di direktori yang belum Anda periksa. Selalu uji ekspansi dengan `echo` atau `printf` terlebih dahulu.

Untuk mencegah ekspansi, kutip pola. Kutip tunggal mematikan semua ekspansi, sedangkan kutip ganda masih mengizinkan `$variabel` tetapi mencegah wildcard dan brace:

```bash
echo "laporan-*.txt"
echo 'file-{1..3}.txt'
```

## Checklist

- [ ] Memahami bahwa wildcard dan brace diperluas oleh shell sebelum perintah dijalankan.
- [ ] Membedakan `*`, `?`, dan `[...]`.
- [ ] Memakai brace expansion untuk membuat banyak nama sekaligus.
- [ ] Menguji ekspansi dengan `echo` sebelum menjalankan `rm`.
- [ ] Mengutip pola saat ingin teks ditampilkan apa adanya.

Pelajaran terkait: [Menentukan File Berdasarkan Nama](/system-administration/016-menentukan-file-berdasarkan-nama), [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), dan [Lab: Mengelola File dari Command Line](/system-administration/024-lab-mengelola-file-dari-command-line).
