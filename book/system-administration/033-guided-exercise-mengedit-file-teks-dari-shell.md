# Guided Exercise: Mengedit File Teks dari Shell

Latihan ini memandu Anda membuat berkas konfigurasi contoh, mengubahnya di Vim dengan menyisipkan, menghapus, mencari, dan mengganti teks, lalu memverifikasi hasilnya. Anda juga mencoba tiga mode visual dan program `vimtutor` yang disediakan paket `vim-enhanced`. Semua pekerjaan dilakukan di direktori pribadi sehingga tidak ada konfigurasi sistem yang tersentuh. Pelajari konsepnya di [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat berpindah mode Vim dengan benar, menyimpan perubahan, membuat backup, memilih teks dalam mode visual, dan membandingkan hasil edit. Anda memerlukan akun user biasa di RHEL 9 dan akses ke terminal. Tidak diperlukan akses sudo.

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

## Langkah 1: Membuka berkas dan mencari teks

Buka berkas dengan `vim app.conf`. Tekan `/8080` lalu `Enter` untuk mencari port. Tekan `n` untuk hasil berikutnya dan `N` untuk kembali ke hasil sebelumnya. Setelah selesai, tekan `Esc` untuk memastikan Anda berada di mode Normal.

## Langkah 2: Mengganti nilai dan menambah baris

Ketik `:%s/8080/9090/g` lalu `Enter` untuk mengganti semua kemunculan `8080` menjadi `9090`. Tekan `G` menuju akhir berkas, lalu `o` untuk membuka baris baru di bawah dan masuk mode Insert. Ketik `max_clients = 200`, lalu tekan `Esc`. Untuk menyisipkan baris di atas posisi kursor, gunakan `O` (huruf besar). Tombol `a` juga berguna untuk menambahkan teks di akhir baris saat ini.

## Langkah 3: Menghapus dan membatalkan perubahan

Tekan `gg` menuju awal berkas lalu `j` untuk turun ke baris kedua (`server_name`). Tekan `dd` untuk menghapus baris tersebut. Jika salah, tekan `u` untuk membatalkan dan `Ctrl` + `r` untuk mengulang. Tombol `x` menghapus satu karakter, berguna untuk perbaikan kecil tanpa menghapus seluruh baris. Setelah yakin, lanjutkan ke langkah berikutnya.

## Langkah 4: Berlatih tiga mode visual

Mode visual dipakai untuk memilih sebagian teks sebelum menyalin atau menghapusnya. Letakkan kursor pada baris yang ingin Anda hapus, tekan `Shift` + `v` untuk memilih seluruh baris, lalu tekan `x`. Label `VISUAL LINE` muncul di bawah layar. Tekan `v` untuk memilih karakter demi karakter; layar akan menampilkan `VISUAL`. Tekan `Ctrl` + `v` untuk memilih blok persegi, dengan label `VISUAL BLOCK`; ini paling berguna pada berkas berkolom. Tekan `Esc` untuk keluar dari mode visual tanpa mengubah apa pun.

Coba pilih beberapa karakter pada baris `debug = true` dengan `v`, geser panah kanan, lalu tekan `y` untuk menyalin. Pindahkan kursor ke baris lain dan tekan `p` untuk menempel, lalu hapus hasilnya dengan `u`.

## Langkah 5: Menyimpan dan keluar

Ketik `:wq` lalu `Enter`. `:w` menyimpan tanpa keluar. Untuk keluar tanpa menyimpan sama sekali, tekan `Esc`, ketik `:q!`, lalu `Enter`. Jangan memakai `:q!` kecuali Anda memang ingin membuang semua perubahan.

## Langkah 6: Memakai vimtutor

Jalankan `vimtutor` dari prompt. Tutorial ini bersumber dari paket `vim-enhanced` dan memandu latihan dasar mulai dari pergerakan kursor, penghapusan, penyisipan, hingga penyimpanan. Empat tombol `h`, `j`, `k`, `l` awalnya dipakai karena `vi` dirancang pada masa ketika panah keyboard belum selalu tersedia. Cara mengingatnya: `hang` ke belakang, `jump` ke bawah, `kick` ke atas, dan `leap` ke depan.

```bash
vimtutor
```

Kerjakan pelajaran 1.1 sampai 1.6. Pelajaran 1.2 menunjukkan bahwa kadang lebih baik membuang perubahan dengan `:q!` daripada meninggalkan berkas penting dalam keadaan salah. Pelajaran 1.3 melatih penghapusan dengan `x`, pelajaran 1.4 dan 1.5 melatih penyisipan dengan `i` serta varian lain untuk menentukan posisi kursor, dan pelajaran 1.6 mengakhiri dengan `:wq`. Ringkasan Pelajaran 1 bisa Anda baca sebelum keluar. Masih ada enam pelajaran lanjutan yang boleh dipelajari bila ingin mendalam.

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

Hasil yang diharapkan: `listen = 9090`, baris `server_name` sudah tidak ada, dan `max_clients = 200` berada di akhir berkas. `diff -u` menampilkan perubahan pada baris listen, penghapusan `server_name`, dan baris baru.

Jika `:wq` gagal dengan pesan `E32: No file name`, berkas belum memiliki nama; simpan dengan `:wq app.conf`. Bila tombol `i` malah menyisipkan huruf, Anda sudah berada di mode Insert; tekan `Esc` lebih dulu.

## Pembersihan dan pemulihan

Untuk mengembalikan berkas ke versi awal, salin backup dengan `cp -a app.conf.bak app.conf`. Setelah selesai memeriksa hasil, hapus direktori latihan.

> [!CAUTION]
> Pastikan direktori kerja adalah `~/latihan-06` sebelum menjalankan `rm -r`; jangan memakai wildcard yang tidak perlu.

```bash
cd ~
rm -r ~/latihan-06
```

Pelajaran terkait: [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), dan [Lab: Mengelola File Teks](/system-administration/036-lab-mengelola-file-teks).
