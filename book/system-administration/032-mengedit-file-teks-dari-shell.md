# Mengedit File Teks dari Shell

Hampir semua konfigurasi layanan di RHEL 9 disimpan sebagai teks di bawah `/etc`. Formatnya bisa berupa daftar pengaturan, gaya INI, XML, YAML, dan lain-lain. Keuntungannya adalah berkas seperti itu bisa dibuka dengan editor teks apa pun, termasuk melalui terminal, koneksi `ssh`, atau Web Console, tanpa memerlukan desktop grafis.

## Memilih editor dan paket Vim

`vim` hampir selalu terpasang, termasuk pada instalasi minimal, dan menjadi editor default banyak alat administrasi. `nano` lebih sederhana untuk pengeditan singkat bila tersedia. Keduanya dijalankan dengan nama berkas sebagai argumen. Untuk berkas milik root, jalankan editor dengan `sudo`.

```bash
vim ~/latihan/pesan.txt
nano ~/latihan/pesan.txt
sudo vim /etc/ssh/sshd_config
```

Ada dua paket yang menyediakan editor ini. `vim-minimal` membawa `vi` dengan fitur inti, cukup untuk membuka berkas lewat `vi nama-berkas`. `vim-enhanced` menyediakan fitur lengkap, sistem bantuan daring, dan program tutorial; perintahnya `vim nama-berkas`. Fitur inti tersedia di kedua perintah. Jika `vim-enhanced` terpasang, user biasa mendapat alias shell sehingga mengetik `vi` sebenarnya menjalankan `vim`. Alias ini tidak berlaku untuk root dan user lain dengan UID di bawah 200, yang dipakai layanan sistem. Untuk memaksa `vi` asli, gunakan `\vi`, dan bandingkan kemampuannya lewat `\vi --version` serta `vim --version`.

Vim adalah pengembangan dari `vi`. Standar POSIX menetapkan `vi` pada Linux dan sistem mirip UNIX lain, sehingga kemampuan yang dipelajari di sini juga berguna di tempat lain, misalnya pada macOS yang menyertakan Vim versi ringan. Vim mendukung pembagian layar, pewarnaan, dan highlight saat mengedit.

## Mode Vim dan cara berpindah

Vim punya beberapa mode: command mode untuk navigasi dan perintah, insert mode untuk mengetik teks, visual mode untuk memilih bagian teks, serta extended command mode untuk menyimpan dan keluar. Efek dari satu tombol berbeda tiap mode, jadi selalu periksa posisi Anda.

File dibuka dalam command mode (sering disebut mode Normal). Tekan `i` untuk masuk insert mode, ketik teks, lalu tekan `Esc` untuk kembali. Tombol `v` masuk visual mode, `Shift` + `v` memilih satu baris penuh, dan `Ctrl` + `v` memilih blok persegi. Tombol `:` memulai extended command mode. Bila ragu, tekan `Esc` beberapa kali karena menekan `Esc` di command mode tidak berbahaya.

Peta perpindahan antarmode Vim:

```mermaid
flowchart LR
  Normal["command mode - mode Normal"]
  Insert["insert mode - mengetik teks"]
  Visual["visual mode - memilih teks"]
  Extended["extended command mode - perintah titik dua"]
  Normal -->|"tombol i atau a"| Insert
  Insert -->|"tombol Esc"| Normal
  Normal -->|"tombol v, Shift v, atau Ctrl v"| Visual
  Visual -->|"tombol Esc"| Normal
  Normal -->|"tombol titik dua"| Extended
  Extended -->|"tombol Enter atau Esc"| Normal
```

Tombol dasar yang disarankan untuk pemula:

- `u` membatalkan penyuntingan terakhir.
- `x` menghapus satu karakter.
- `h`, `j`, `k`, `l` menggerakkan kursor ke kiri, bawah, atas, dan kanan. Tombol ini berasal dari masa awal `vi` ketika panah keyboard belum bisa diandalkan.
- `a` menambahkan teks di akhir baris saat ini.
- `:w` menyimpan berkas tanpa keluar, `:wq` menyimpan lalu keluar, `:q!` keluar dan membuang semua perubahan sejak penyimpanan terakhir.

Navigasi yang lebih jauh: `w` maju satu kata dan `b` mundur satu kata. `gg` menuju awal berkas, `G` menuju akhir, dan `:42` menuju baris 42. Pencarian memakai `/kata` lalu `Enter`, dengan `n` untuk hasil berikutnya dan `N` untuk hasil sebelumnya.

## Mengedit, menyalin, dan mengganti

Di mode Normal, `dd` menghapus satu baris, `yy` menyalin baris, dan `p` menempel di bawah kursor. Tombol `o` membuka baris baru di bawah kursor dan langsung masuk insert mode; `O` membuka baris di atas. `Ctrl` + `r` mengulang perubahan yang dibatalkan dengan `u`.

Untuk menyalin bagian tertentu, arahkan kursor ke karakter pertama, masuk visual mode dengan `v`, perluas pilihan memakai tombol panah, tekan `y` untuk menyalin ke memori, lalu pindah kursor dan tekan `p` untuk menempel. Visual mode berguna untuk menyunting banyak baris atau kolom; `VISUAL`, `VISUAL LINE`, dan `VISUAL BLOCK` muncul di bawah layar sesuai mode yang aktif. Blok persegi sangat cocok untuk berkas data berkolom.

Penggantian teks dilakukan dari extended command mode. `:%s/lama/baru/g` mengganti semua kemunculan di seluruh berkas, sedangkan `:s/lama/baru/g` hanya pada baris saat ini.

```text
/8080
:%s/8080/9090/g
```

Program tutorial `vimtutor` dari paket `vim-enhanced` adalah cara terbaik untuk melatih semua tombol ini. Mulailah dari kemampuan dasar, lalu tambah kosakata tombol secara bertahap.

## Menyimpan dan keluar

Simpan dan keluar dengan `:wq`. `:w` menyimpan tanpa keluar, `:q` keluar bila tidak ada perubahan, dan `:q!` keluar dengan membuang semua perubahan. Tanda `!` memaksa, jadi gunakan `:q!` hanya ketika perubahan memang tidak diinginkan. Bila berkas belum punya nama, simpan dengan `:wq nama-file`.

## Menyesuaikan Vim

Berkas `/etc/vimrc` mengatur perilaku Vim untuk seluruh sistem, sedangkan `~/.vimrc` berlaku untuk satu user. Di sana Anda bisa menetapkan lebar tab, syntax highlighting, skema warna, dan pengaturan lain. Pengaturan ini penting untuk format seperti YAML yang sensitif terhadap spasi.

```text
autocmd FileType yaml setlocal ts=2
set number
```

Contoh di atas menetapkan tab stop dua spasi untuk berkas YAML dan menampilkan nomor baris pada semua berkas. Daftar lengkap opsi ada di referensi Vim yang disebut di akhir pelajaran ini.

## Mengedit berkas /etc dengan aman

Sebelum mengubah berkas konfigurasi sistem, buat salinan bertanggal dengan `cp -a`, lalu uji sintaks layanan setelah mengedit. Untuk berkas yang memiliki alat khusus, jangan edit langsung: gunakan `sudo visudo` untuk `/etc/sudoers` dan `sudo systemctl edit <unit>` untuk drop-in systemd.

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
> `sed -i` menulis langsung ke berkas asli. Tanpa `-i.bak` atau salinan terpisah, kesalahan pola dapat sulit dikembalikan.

Rujukan tambahan: halaman manual `vim (1)`, perintah `:help` di dalam Vim bila `vim-enhanced` terpasang, dan [Vim Reference Manual: Vim Options](https://vimhelp.org/options.txt.html#options.txt).

## Checklist

- [ ] Tekan `Esc` sebelum memberi perintah Vim dan gunakan `:wq` untuk menyimpan lalu keluar.
- [ ] Membedakan command, insert, visual, dan extended command mode.
- [ ] Memakai `vimtutor` untuk melatih tombol dasar.
- [ ] Menyesuaikan perilaku lewat `/etc/vimrc` atau `~/.vimrc`.
- [ ] Buat salinan bertanggal sebelum mengedit berkas di bawah `/etc`.
- [ ] Uji sintaks layanan dan siapkan sesi cadangan sebelum reload.
- [ ] Bandingkan hasil edit dengan `diff -u` terhadap salinan lama.
- [ ] Gunakan `visudo` atau `systemctl edit` untuk berkas yang dikelola alat khusus.

Pelajaran terkait: [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program), [Guided Exercise: Mengedit File Teks dari Shell](/system-administration/033-guided-exercise-mengedit-file-teks-dari-shell), dan [Lab: Mengelola File Teks](/system-administration/036-lab-mengelola-file-teks).
