# Guided Exercise 06: Mengedit Konfigurasi dengan Vim

Latihan ini memandu Anda membuat file konfigurasi sederhana, mengubahnya di Vim dengan insert, hapus, cari, dan ganti, lalu memverifikasi hasilnya di terminal. Latihan ini melengkapi [Mengedit File dengan Vim](/system-administration/026-edit-file-dengan-vim) dan [Membandingkan dan Merapikan File Teks](/system-administration/027-membandingkan-dan-merapikan-teks). Semua pekerjaan dilakukan di direktori pribadi.

## Tujuan

- Berpindah mode Vim dengan benar dan keluar tanpa kehilangan perubahan.
- Menggunakan `i`, `dd`, `/kata`, `:%s/lama/baru/g`, `:wq`.
- Menyimpan backup dan membandingkan hasil edit.

## Persiapan

```bash
mkdir -p ~/latihan-06
cd ~/latihan-06
cat > app.conf <<'EOF'
listen = 8080
server_name = lab01
timeout = 30
debug = true
EOF
cp -a app.conf app.conf.bak
```

## Langkah

### Langkah 1: Buka dan cari

```bash
vim app.conf
```

Tekan `/8080` lalu `Enter` untuk menemukan port. Tekan `n` untuk hasil berikutnya. Tetap di mode Normal.

### Langkah 2: Ganti dan tambah baris

Ketik `:%s/8080/9090/g` lalu `Enter` untuk mengganti semua kemunculan 8080. Tekan `G` menuju akhir file, lalu `o` untuk membuka baris baru di bawah dan masuk mode Insert. Ketik `max_clients = 200`, lalu tekan `Esc`. Untuk menyisipkan baris di atas posisi kursor, pakai `O` (huruf besar). Tekan `gg` menuju awal dan `j` untuk turun ke baris kedua.

### Langkah 3: Hapus dan batalkan

Di baris kedua, tekan `dd` untuk menghapus baris `server_name`. Jika salah, tekan `u` untuk membatalkan. Setelah yakin, tekan `Ctrl+R` hanya bila perlu mengulang perubahan yang dibatalkan.

### Langkah 4: Simpan dan keluar

Ketik `:wq` lalu `Enter`. Jika ada salah ketik perintah, tekan `Esc` lalu ulangi. Untuk keluar tanpa menyimpan perubahan sama sekali, tekan `Esc`, ketik `:q!`, lalu `Enter`. Jangan memakai `:q!` kecuali Anda memang ingin membuang semua perubahan.

## Verifikasi

```bash
cat app.conf
grep -n "listen" app.conf
diff -u app.conf.bak app.conf
less app.conf
```

Contoh output (nilai dapat berbeda):

```text
$ cat app.conf
listen = 9090
timeout = 30
debug = true
max_clients = 200
```

Hasil yang diharapkan: `listen = 9090`, baris `server_name` sudah tidak ada, dan `max_clients = 200` berada di akhir file. `diff -u` menampilkan perubahan pada baris listen, penghapusan server_name, dan baris baru. Di `less`, keluar dengan `q`.

## Troubleshooting

Jika tombol `i` malah menyisipkan huruf, Anda mungkin sudah di mode Insert. Tekan `Esc` dulu. Jika `:wq` gagal dengan `E32: No file name`, file belum punya nama; simpan dengan `:wq app.conf`. Untuk membatalkan semua perubahan dan kembali ke versi awal, salin ulang dari backup dengan `cp -a app.conf.bak app.conf`.

> [!TIP]
> Salinan `app.conf.bak` dengan `cp -a` memungkinkan Anda kembali ke versi awal kapan saja.

Pelajaran terkait: [Mengedit File dengan Vim](/system-administration/026-edit-file-dengan-vim), [Membandingkan dan Merapikan File Teks](/system-administration/027-membandingkan-dan-merapikan-teks), dan [Lab 06: Membuat dan Membandingkan File Konfigurasi](/system-administration/029-lab-06-konfigurasi-teks).
