# Lab 03: Navigasi dan Variabel Shell

Lab ini menggabungkan navigasi direktori, variabel lingkungan, command substitution, dan skrip kecil. Tujuannya menghasilkan ringkasan sistem yang dapat dijalankan ulang dari direktori mana pun.

## Tujuan dan sumber daya

Anda akan membuat ruang kerja, memeriksa variabel lingkungan yang relevan, menulis skrip ringkasan, dan menyimpan bukti eksekusi. Gunakan VM lab dan shell bash sebagai user biasa. Alat yang dibutuhkan sudah tersedia di RHEL 9: `bash`, `env`, `printf`, `date`, `uname`, dan utilitas inti lain. Tidak perlu mengubah file sistem.

## Tugas

1. Buat ruang kerja `~/lab03` dengan subdirektori `bin`, `data`, dan `logs`. Berpindah antar subdirektori memakai kombinasi path absolut dan relatif, lalu kembali ke home. Catat path absolut ruang kerja di laporan.
2. Periksa variabel lingkungan `SHELL`, `HOME`, `USER`, `LANG`, dan `PATH`. Simpan ringkasan variabel yang relevan ke `~/lab03/logs/lingkungan.txt` menggunakan redirect. Hitung jumlah entri di `PATH` dengan memisahkannya pada tanda titik dua. Jangan menyalin seluruh output `env` jika ada token atau data sensitif.
3. Buat skrip `~/lab03/bin/ringkasan.sh` yang dapat dieksekusi, misalnya dengan `chmod +x`. Skrip harus memakai variabel dan command substitution untuk mencetak: nama host, user aktif, versi kernel, nama dan versi OS dari `/etc/os-release`, jumlah entri `PATH`, serta tanggal. Gunakan `printf` agar format keluar rapi. Skrip harus bekerja walaupun dijalankan dari direktori lain, misalnya dari `/tmp`.
4. Jalankan skrip, lalu simpan keluarannya ke `~/lab03/logs/$(date +%F)-ringkasan.txt`. Pastikan nama file log memakai tanggal yang dihasilkan command substitution. Catat juga kode keluar skrip saat dijalankan ke laporan atau file `~/lab03/logs/status.txt`.
5. Tulis `~/lab03/catatan.txt` yang memuat path absolut ruang kerja, nilai variabel penting tanpa rahasia, jumlah entri `PATH`, nama dan versi OS, versi kernel, nama file log, cara menjalankan skrip, dan penjelasan singkat perbedaan variabel shell dengan variabel yang diekspor ke proses anak.

## Kriteria verifikasi

Lab selesai jika struktur direktori lengkap, skrip dapat dieksekusi dan lolos pemeriksaan sintaks, log tanggal berisi semua data yang diminta, skrip menghasilkan data sama saat dijalankan dari `/tmp`, dan laporan menjelaskan perbedaan `export`. Verifikasi dengan:

```bash
bash -n ~/lab03/bin/ringkasan.sh && echo "sintaks ok"
test -x ~/lab03/bin/ringkasan.sh && echo "skrip dapat dijalankan"
cd /tmp && ~/lab03/bin/ringkasan.sh
ls ~/lab03/logs
find ~/lab03 -maxdepth 2 -type f -printf '%p\n'
```

Contoh output (nilai dapat berbeda):

```text
sintaks ok
skrip dapat dijalankan
Host: lab01
User: andi
```

```text
2026-12-21-ringkasan.txt
status.txt
```

Nilai variabel dan command substitution dijelaskan di [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell), sedangkan pembacaan exit code dibahas di [Exit Code, Operator, dan Alur Perintah](/system-administration/012-exit-code-dan-alur-perintah).

Jika skrip gagal dari `/tmp`, periksa apakah ada path relatif yang seharusnya absolut atau apakah nilai variabel dikutip dengan benar. Jika log kosong, jalankan skrip langsung untuk melihat pesan kesalahan dan periksa kode keluarnya.

## Pembersihan

Simpan laporan dan log sampai diperiksa. Hapus hanya file sementara di `~/lab03/data` jika ada. Untuk menghapus seluruh ruang kerja setelah bukti dicatat, kembali ke home, pastikan path dengan `realpath ~/lab03`, lalu jalankan `rm -rf -- ~/lab03`. Perintah itu destruktif, jadi jalankan hanya di VM lab dan jangan salah menuliskan path. Tidak ada konfigurasi sistem yang perlu dipulihkan kecuali Anda mengubah file di luar ruang kerja; dalam hal itu pulihkan snapshot VM.

> [!CAUTION]
> `rm -rf -- ~/lab03` tidak dapat dibatalkan dan tidak memakai tempat sampah. Pastikan `realpath ~/lab03` menunjuk ke ruang kerja lab sebelum menekan Enter.

Pelajaran terkait: [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell), [Guided Exercise 03: Menjelajah Shell](/system-administration/013-guided-exercise-03-shell), dan [Manipulasi File Dasar](/system-administration/015-manipulasi-file-dasar).
