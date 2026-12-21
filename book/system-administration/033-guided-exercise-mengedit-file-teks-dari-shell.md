# Guided Exercise: Mengedit File Teks dari Shell

Latihan ini memandu Anda membuat file konfigurasi contoh, mengubahnya di Vim dengan menyisipkan, menghapus, mencari, dan mengganti teks, lalu memverifikasi hasilnya. Semua pekerjaan dilakukan di direktori pribadi sehingga tidak ada konfigurasi sistem yang tersentuh. Pelajari konsepnya di [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat berpindah mode Vim dengan benar, menyimpan perubahan, membuat backup, dan membandingkan hasil edit. Anda memerlukan akun user biasa di RHEL 9 dan akses ke terminal. Tidak diperlukan akses sudo.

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

## Langkah 1: Membuka file dan mencari teks

Buka file dengan `vim app.conf`. Tekan `/8080` lalu `Enter` untuk mencari port. Tekan `n` untuk hasil berikutnya. Setelah selesai, tekan `Esc` untuk memastikan Anda berada di mode Normal.

## Langkah 2: Mengganti nilai dan menambah baris

Ketik `:%s/8080/9090/g` lalu `Enter` untuk mengganti semua kemunculan `8080` menjadi `9090`. Tekan `G` menuju akhir file, lalu `o` untuk membuka baris baru di bawah dan masuk mode Insert. Ketik `max_clients = 200`, lalu tekan `Esc`. Untuk menyisipkan baris di atas posisi kursor, gunakan `O` (huruf besar).

## Langkah 3: Menghapus dan membatalkan perubahan

Tekan `gg` menuju awal file lalu `j` untuk turun ke baris kedua (`server_name`). Tekan `dd` untuk menghapus baris tersebut. Jika salah, tekan `u` untuk membatalkan. Setelah yakin, lanjutkan ke langkah berikutnya.

## Langkah 4: Menyimpan dan keluar

Ketik `:wq` lalu `Enter`. Untuk keluar tanpa menyimpan sama sekali, tekan `Esc`, ketik `:q!`, lalu `Enter`. Jangan memakai `:q!` kecuali Anda memang ingin membuang semua perubahan.

## Kriteria verifikasi

```bash
cat app.conf
grep -n "listen" app.conf
diff -u app.conf.bak app.conf
```

Contoh output (nilai dapat berbeda):

```text
$ cat app.conf
listen = 9090
timeout = 30
debug = true
max_clients = 200
```

Hasil yang diharapkan: `listen = 9090`, baris `server_name` sudah tidak ada, dan `max_clients = 200` berada di akhir file. `diff -u` menampilkan perubahan pada baris listen, penghapusan `server_name`, dan baris baru.

Jika `:wq` gagal dengan pesan `E32: No file name`, file belum memiliki nama; simpan dengan `:wq app.conf`. Jika tombol `i` malah menyisipkan huruf, Anda sudah berada di mode Insert; tekan `Esc` lebih dulu.

## Pembersihan dan pemulihan

Untuk mengembalikan file ke versi awal, salin backup dengan `cp -a app.conf.bak app.conf`. Setelah selesai memeriksa hasil, hapus direktori latihan.

> [!CAUTION]
> Pastikan direktori kerja adalah `~/latihan-06` sebelum menjalankan `rm -r`; jangan memakai wildcard yang tidak perlu.

```bash
cd ~
rm -r ~/latihan-06
```

Pelajaran terkait: [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), dan [Lab: Mengelola File Teks](/system-administration/036-lab-mengelola-file-teks).
