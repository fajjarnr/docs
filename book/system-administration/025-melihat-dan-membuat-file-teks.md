# Melihat dan Membuat File Teks

Di RHEL 9, konfigurasi layanan, log, dan skrip semuanya berupa file teks. Sebelum bisa mengubah file dengan aman, Anda perlu terbiasa melihat isinya, membuat file baru, dan mengarahkan output perintah ke tempat yang tepat. Pelajaran ini membahas perintah dasar tersebut beserta kebiasaan yang aman.

## Melihat isi file

`cat` menampilkan seluruh isi file ke layar. Perintah ini cocok untuk file pendek, tetapi jangan dipakai pada file biner atau log berukuran besar karena terminal akan dibanjiri teks. Untuk file panjang gunakan `less` agar dapat menggulung ke atas dan bawah. Di dalam `less`, tekan `Space` untuk halaman berikutnya, ketik `/` untuk mencari, lalu `Enter`, dan tekan `q` untuk keluar.

`head` dan `tail` menampilkan bagian awal atau akhir file. Opsi `-f` pada `tail` mengikuti file yang sedang ditulis, sehingga berguna untuk memantau log secara langsung. Tekan `Ctrl+C` untuk berhenti.

```bash
cat /etc/hostname
less /var/log/messages
head -n 20 /var/log/messages
tail -n 50 /var/log/secure
tail -f /var/log/messages
wc -l /etc/passwd
```

Contoh output (nilai dapat berbeda):

```text
$ wc -l /etc/passwd
42 /etc/passwd
$ head -n 3 /etc/passwd
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
```

`wc` menghitung baris (`-l`), kata (`-w`), atau byte (`-c`). Hitungan baris sering dipakai untuk memastikan jumlah entri setelah mengubah file.

## Membuat file dengan redirection

Shell dapat mengarahkan output perintah ke file. Tanda `>` menimpa isi file tanpa konfirmasi, sedangkan `>>` menambahkan di akhir file. Karena `>` langsung menghapus isi lama, periksa ulang nama file sebelum menekan `Enter`.

> [!CAUTION]
> Redirection `>` langsung menimpa isi file tanpa konfirmasi. Periksa ulang nama file sebelum menjalankannya.

Dasar manipulasi file dibahas di [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar), sedangkan untuk mengedit isi file lanjut ke [Mengedit File dengan Vim](/system-administration/026-edit-file-dengan-vim).

```bash
echo "catatan pertama" > ~/latihan.txt
echo "catatan kedua" >> ~/latihan.txt
date >> ~/latihan.txt
cat > ~/catatan.txt
```

Perintah `cat >` terakhir membaca input dari keyboard hingga Anda menekan `Ctrl+D`. Untuk menulis sekaligus menampilkan ke layar, gunakan `tee`. Opsi `-a` membuat `tee` menambahkan ke file, sedangkan tanpa opsi itu file akan ditimpa.

```bash
echo "baris baru" | tee -a ~/latihan.txt
```

## Output standar dan error standar

Setiap perintah punya tiga aliran: input standar (0), output standar (1), dan error standar (2). Keduanya tampil di terminal, tetapi bisa dipisahkan atau digabungkan. Mengirim error ke `/dev/null` menyembunyikannya, misalnya saat mencari di seluruh sistem sebagai user biasa. Jangan sembunyikan error ketika sedang mendiagnosis masalah, karena pesan itu sering berisi petunjuk penting.

```bash
find /etc -name "*.conf" > ~/daftar-conf.txt 2> ~/error.txt
find /etc -name "*.conf" > ~/gabungan.txt 2>&1
find / -name "hosts" 2>/dev/null
```

## Here-document dan pipe

Here-document menulis beberapa baris input langsung di terminal atau skrip. Kutip pada `'EOF'` mencegah shell memperluas variabel seperti `$HOME` di dalam teks, sedangkan tanpa kutip variabel akan diganti nilainya.

```bash
cat > ~/latihan/pesan.txt <<'EOF'
Baris pertama
Baris kedua dengan $HOME literal
EOF
```

Pipe `|` mengirim output satu perintah ke input perintah berikutnya. Rantai pipe memungkinkan penyaringan data tanpa file sementara.

```bash
ls -l /etc | less
grep -i "error" /var/log/messages | tail -n 20
```

## Ringkasan

- Gunakan `cat` untuk file pendek, `less` untuk file panjang, dan `tail -f` untuk memantau log.
- Ingat perbedaan `>` yang menimpa dan `>>` yang menambahkan isi.
- Pisahkan stdout dan stderr saat perlu, dan jangan sembunyikan error saat troubleshooting.
- Here-document dan pipe membantu membuat serta menyaring teks tanpa file sementara.

Pelajaran terkait: [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar), [Manajemen Path dan Operasi File yang Aman](/system-administration/017-manajemen-path-dan-file-aman), dan [Mengedit File dengan Vim](/system-administration/026-edit-file-dengan-vim).
