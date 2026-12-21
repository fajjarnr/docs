# Manajemen Path dan Operasi File yang Aman

Banyak insiden kecil di server berasal dari salah ketik path: menyalin ke direktori yang salah, menimpa konfigurasi tanpa backup, atau menghapus file yang sebenarnya masih dipakai. Pelajaran ini membahas cara membaca path, bagaimana shell menemukan perintah, dan kebiasaan yang mengurangi risiko tersebut.

## Path absolut dan relatif

Path absolut dimulai dari `/` dan tidak bergantung pada posisi direktori kerja. Path relatif dihitung dari direktori tempat Anda berada.

```bash
pwd
cat /etc/hosts
cd ~/latihan
cat ./catatan.txt
cat ../latihan/catatan.txt
realpath ./catatan.txt
```

`./` menegaskan path di direktori saat ini, sedangkan `../` naik satu tingkat. `realpath` dan `readlink -f` menampilkan lokasi akhir setelah semua tautan diselesaikan. Di skrip dan konfigurasi sistem, gunakan path absolut karena direktori kerja bisa berbeda saat dijalankan. Di shell interaktif, path relatif lebih singkat, tetapi periksa `pwd` dan `ls` sebelum menimpa atau menghapus.

Nama file yang diawali tanda hubung bisa dibaca sebagai opsi perintah. Awali dengan `./` atau gunakan `--`:

```bash
ls -l -- ./-laporan.txt
rm -- ./-fileaneh.txt
```

## Pencarian perintah lewat PATH

Saat Anda mengetik nama perintah, shell mencari di setiap direktori pada variabel `PATH` secara berurutan dan menjalankan yang pertama ditemukan. Direktori pengguna biasanya ada di depan, sehingga skrip lokal bisa menutupi perintah sistem.

```bash
echo "$PATH"
type -a python3
which cp
command -v cp
echo "$HOME/bin:$PATH"
```

`type -a` menunjukkan semua lokasi yang cocok. Jika perintah yang dijalankan bukan yang Anda harapkan, periksa urutan `PATH` dan keberadaan file lain dengan nama sama. Jangan menambahkan `.` ke `PATH`; file di direktori kerja yang tidak dikenal bisa ikut dieksekusi.

Contoh output (nilai dapat berbeda):

```text
python3 is /usr/bin/python3
python3 is /bin/python3
```

```text
/home/andi/latihan/catatan.txt
```

Path absolut dan relatif diperkenalkan di [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell), sedangkan operasi file dasar ada di [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar).

## Menghindari timpa dan menghapus tanpa sisa

Redirection `>` dan `cp` menimpa tanpa bertanya. Untuk mencegah, aktifkan `set -o noclobber` di shell sehingga `>` menolak menimpa file yang ada, dan gunakan `>|` bila memang ingin menimpa. Opsi `-i` pada `cp`, `mv`, dan `rm` meminta konfirmasi.

```bash
set -o noclobber
echo "data baru" > ~/latihan/laporan.txt
echo "data baru" >| ~/latihan/laporan.txt
cp -i sumber.txt tujuan.txt
alias rm='rm -i'
```

Alias hanya berlaku di shell interaktif dan bisa dilewati dengan `command rm`, jadi biasakan memeriksa target secara langsung. Sebelum menghapus banyak file, tampilkan daftar hasil globbing:

```bash
printf '%s\n' ~/latihan/rusak/*
```

Jika ragu, pindahkan ke direktori karantina lalu hapus setelah yakin. Untuk file di `/etc`, jangan menghapus konfigurasi lama sebelum ada backup yang bisa dipulihkan dan perubahan sudah diuji.

## Backup sebelum perubahan

> [!CAUTION]
> Redirection `>` dan `cp` menimpa file tujuan tanpa bertanya. Sebelum mengubah file konfigurasi di `/etc`, buat salinan bertanggal dan pastikan Anda punya akses konsol sebelum mengedit konfigurasi SSH atau jaringan.

Sebelum mengedit file penting, buat salinan dengan penanda waktu. Untuk file konfigurasi yang punya alat uji sintaks, uji setelah mengubah dan kembalikan salinan bila gagal. Setelah perubahan terbukti, simpan backup di luar direktori kerja agar tidak ikut tertimpa.

```bash
cp -a /etc/ssh/sshd_config ~/backup/sshd_config.$(date +%F-%H%M)
diff -u ~/backup/sshd_config.2026-12-21-0900 /etc/ssh/sshd_config
```

Untuk operasi massal sebagai root, uji perintah pada salinan di direktori sementara atau lab VM terlebih dahulu. Catat perintah yang dijalankan agar bisa diulang atau dibatalkan.

## Checklist

- [ ] Pastikan `pwd` dan target sebelum menimpa atau menghapus file.
- [ ] Gunakan path absolut di skrip dan periksa `type -a` jika perintah terasa berbeda.
- [ ] Manfaatkan `noclobber`, `cp -i`, dan daftar glob sebelum eksekusi.
- [ ] Selalu buat backup bertanggal sebelum mengubah konfigurasi penting.

Pelajaran terkait: [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell), [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar), dan [Link, Pencarian, dan Metadata File](/system-administration/016-link-pencarian-dan-metadata).
