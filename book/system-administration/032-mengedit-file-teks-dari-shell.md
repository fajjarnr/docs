# Mengedit File Teks dari Shell

Hampir semua konfigurasi layanan di RHEL 9 berupa file teks di bawah `/etc`. Administrator perlu mengedit file tersebut dengan cepat, membandingkan perubahan, dan memulihkan kondisi lama bila terjadi kesalahan. Pelajaran ini membahas editor `vim` dan `nano`, perintah `sed` untuk perubahan terarah, serta pemeriksaan hasil edit dengan `diff`.

## Memilih editor

`vim` hampir selalu terpasang, termasuk pada instalasi minimal, dan menjadi editor default banyak alat administrasi. `nano` lebih sederhana untuk pengeditan singkat jika tersedia. Keduanya dijalankan dengan nama file sebagai argumen. Untuk file milik root, jalankan editor dengan `sudo`.

```bash
vim ~/latihan/pesan.txt
nano ~/latihan/pesan.txt
sudo vim /etc/ssh/sshd_config
```

Jika ragu sedang berada di mode apa di Vim, tekan `Esc` beberapa kali sampai kembali ke mode Normal.

## Mode dan navigasi Vim

Vim memiliki mode Normal untuk navigasi dan perintah, mode Insert untuk mengetik, dan mode Command-line untuk menyimpan atau keluar. File dibuka dalam mode Normal. Tekan `i` untuk masuk mode Insert, ketik teks, lalu tekan `Esc` untuk kembali.

Di mode Normal, `h`, `j`, `k`, dan `l` bergerak ke kiri, bawah, atas, dan kanan. Tekan `w` untuk maju satu kata dan `b` untuk mundur. `gg` menuju awal file, `G` menuju akhir, dan `:42` menuju baris 42. Pencarian dilakukan dengan `/kata` lalu `Enter`; tekan `n` untuk hasil berikutnya dan `N` untuk hasil sebelumnya.

## Mengedit, mencari, dan mengganti

Perintah penting di mode Normal adalah `dd` untuk menghapus satu baris, `yy` untuk menyalin baris, `p` untuk menempel, `u` untuk membatalkan perubahan, dan `Ctrl+R` untuk mengulang. Tombol `o` membuka baris baru di bawah kursor dan langsung masuk mode Insert, sedangkan `O` membuka baris di atas.

Penggantian teks dilakukan lewat mode Command-line. `:%s/lama/baru/g` mengganti semua kemunculan di seluruh file, sedangkan `:s/lama/baru/g` hanya pada baris saat ini.

```text
/8080
:%s/8080/9090/g
```

## Menyimpan dan keluar

Simpan dan keluar dari mode Command-line dengan `:wq`. `:w` menyimpan tanpa keluar, `:q` keluar bila tidak ada perubahan, dan `:q!` keluar dengan membuang semua perubahan. Tanda `!` memaksa, jadi gunakan `:q!` hanya ketika perubahan memang tidak diinginkan. Jika file belum memiliki nama, simpan dengan `:wq nama-file`.

## Mengedit file /etc dengan aman

Sebelum mengubah file konfigurasi sistem, buat salinan bertanggal dengan `cp -a`, lalu uji sintaks layanan setelah mengedit. Untuk file yang memiliki alat khusus, jangan edit langsung: gunakan `sudo visudo` untuk `/etc/sudoers` dan `sudo systemctl edit <unit>` untuk drop-in systemd.

```bash
sudo cp -a /etc/ssh/sshd_config /etc/ssh/sshd_config.$(date +%F).bak
sudo vim /etc/ssh/sshd_config
sudo sshd -t
sudo systemctl reload sshd
```

> [!WARNING]
> Mengubah `/etc/ssh/sshd_config` tanpa menguji sintaks dapat membuat layanan SSH gagal dimuat. Uji dengan `sudo sshd -t` sebelum reload dan siapkan sesi SSH kedua untuk berjaga-jaga.

## Membandingkan dan merapikan hasil edit

`diff -u` menampilkan perbedaan baris demi baris dalam format unified, dengan `-` untuk baris lama dan `+` untuk baris baru. Kode keluar `diff` adalah 0 bila sama, 1 bila berbeda, dan 2 bila ada error, jadi nilai 1 bukan kegagalan perintah. Untuk pemeriksaan format, `grep -n '[[:blank:]]$'` menemukan spasi di akhir baris, `cat -A` menampilkan tab sebagai `^I` dan akhir baris sebagai `$`, dan `file` melaporkan akhir baris CRLF.

```bash
diff -u ~/latihan.conf.bak ~/latihan.conf
grep -n '[[:blank:]]$' ~/latihan.conf
file ~/latihan.conf
```

Perubahan teks terarah dapat dilakukan dengan `sed -i.bak`, yang menyimpan salinan asli berekstensi `.bak` sebelum menulis. Uji pola pada salinan atau dengan `sed -n` lebih dulu, lalu bandingkan hasilnya memakai `diff -u`.

```bash
sed -i.bak 's/[[:blank:]]*$//' ~/contoh.conf
sed -i.bak 's/\r$//' ~/contoh-crlf.conf
```

> [!CAUTION]
> `sed -i` menulis langsung ke file asli. Tanpa `-i.bak` atau salinan terpisah, kesalahan pola dapat sulit dikembalikan.

## Checklist

- [ ] Tekan `Esc` sebelum memberi perintah Vim dan gunakan `:wq` untuk menyimpan lalu keluar.
- [ ] Buat salinan bertanggal sebelum mengedit file di bawah `/etc`.
- [ ] Uji sintaks layanan dan siapkan sesi cadangan sebelum reload.
- [ ] Bandingkan hasil edit dengan `diff -u` terhadap salinan lama.
- [ ] Gunakan `visudo` atau `systemctl edit` untuk file yang dikelola alat khusus.

Pelajaran terkait: [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program), [Guided Exercise: Mengedit File Teks dari Shell](/system-administration/033-guided-exercise-mengedit-file-teks-dari-shell), dan [Lab: Mengelola File Teks](/system-administration/036-lab-mengelola-file-teks).
