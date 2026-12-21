# Mengakses Command Line dari Desktop

Bekerja di desktop tidak menghalangi penggunaan command line. Di RHEL 9, GNOME menyediakan aplikasi terminal yang menjalankan shell yang sama dengan konsol teks. Pelajaran ini mengenali lingkungan grafisnya, menunjukkan cara membuka terminal, mengatur jendela dan workspace, serta mengunci atau mengakhiri sesi.

## Lingkungan grafis RHEL 9

Desktop environment adalah antarmuka grafis sistem Linux. RHEL 9 memakai GNOME 40 sebagai lingkungan grafis default, dibangun di atas kerangka grafis Wayland sebagai pilihan utama atau X Window System yang lebih lama.

GNOME Shell menyediakan fungsi antarmuka inti dan dapat dikustomisasi. Tampilan bawannya memakai tema "Standard". Tema alternatif "Classic" lebih mirip GNOME versi lama dan dipakai di rilis RHEL sebelumnya. Pilih salah satu secara permanen saat login dengan mengklik ikon roda gigi di dekat tombol Sign In; ikon itu muncul setelah akun dipilih tetapi sebelum password dimasukkan.

Pada login pertama sebagai user baru, program "Take Tour" bisa dijalankan untuk mengenal fitur RHEL 9. Setelah tur itu diselesaikan atau dilewati, layar GNOME utama muncul. Dokumentasi GNOME Help dibuka dari tombol Activities di sisi kiri bilah atas, lalu dari ikon cincin di dash atau dengan mengarahkan mouse ke ikon Help.

## Bagian-bagian GNOME Shell

Saat berada dalam mode Activities overview, Anda melihat beberapa elemen:

- Bilah atas membentang di pinggiran atas layar. Di dalamnya ada tombol Activities, kontrol volume, jaringan, kalender, dan pengalih metode input keyboard bila lebih dari satu metode dikonfigurasi.
- Activities overview membantu mengatur jendela dan meluncurkan aplikasi. Buka dengan mengklik tombol Activities di pojok kiri atas atau menekan tombol `Super`, yang juga dikenal sebagai tombol Windows atau Command di dekat pojok kiri bawah kebanyakan keyboard. Tiga area utamanya adalah dash di bawah, tampilan jendela di tengah, dan pemilih workspace di kanan.
- Menu sistem di pojok kanan atas mengatur kecerahan layar, menghidupkan atau mematikan koneksi jaringan, pengaturan akun, logout, Settings, kunci layar, dan shutdown.
- Dash, juga disebut dock, adalah daftar ikon yang bisa diatur: aplikasi favorit, aplikasi yang sedang berjalan, dan tombol Show Applications untuk mencari aplikasi lain.
- Tampilan jendela di tengah overview menampilkan thumbnail jendela aktif di workspace saat ini, berguna untuk membawa jendela ke depan atau memindahkannya ke workspace lain.
- Pemilih workspace di sisi kanan menampilkan thumbnail workspace aktif dan memungkinkan perpindahan workspace serta jendela.
- Baki pesan menyimpan notifikasi dari aplikasi atau komponen sistem. Notifikasi biasanya muncul sebentar sebagai satu baris di atas, lalu penandanya tinggal di bilah atas dekat jam. Buka dengan mengklik jam atau menekan `Super` + `M`; tutup dengan mengklik jam lagi, menekan `Esc`, atau `Super` + `M` lagi. Baki ini juga menampilkan kalender dan daftar acara.

Pintasan keyboard dapat dilihat dan diubah lewat menu sistem, tombol Settings, lalu Keyboard di panel kiri. Di panel kanan, buka bagian Keyboard Shortcuts, lalu Customize Shortcuts.

Beberapa pintasan sulit dikirim ke mesin virtual karena sistem operasi host atau aplikasi yang dipakai menangkap tombol fungsi dan tombol `Super`. Di lingkungan pelatihan virtual Red Hat, browser sering tidak meneruskan `Super` ke VM. Klik ikon keyboard di sisi kanan atas jendela browser untuk membuka keyboard di layar. Di keyboard itu, `Super` berlaku sebagai modifier yang menguning saat ditekan sekali, misalnya untuk `Super` + `M` klik `Super` lalu `M`; klik `Super` dua kali untuk menekan dan melepaskannya. Modifier lain adalah `Shift`, `Ctrl`, `Alt`, dan `Caps`, sedangkan `Esc` dan `Menu` dianggap tombol biasa.

## Workspace

Workspace adalah layar desktop terpisah yang berisi kumpulan jendela aplikasi. Anda bisa mengelompokkan jendela menurut tugas, misalnya satu workspace untuk penyiapan server jarak jauh dan satu lagi untuk aplikasi komunikasi. Berpindah bisa dilakukan dengan `Ctrl` + `Alt` + panah kiri atau kanan, atau lewat Activities overview dengan mengklik workspace yang diinginkan. Keuntungan overview adalah jendela bisa diklik dan ditarik antarworkspace memakai pemilih workspace dan tampilan jendela.

Di lingkungan pelatihan berbasis browser, kombinasi `Ctrl` + `Alt` juga biasanya tidak diteruskan ke VM. Keyboard di layar bisa dipakai dengan mengklik `Ctrl`, `Alt`, lalu panah kiri atau kanan, tetapi setidaknya dua workspace harus sedang dipakai. Cara yang lebih sederhana adalah mengklik tombol Activities lalu memilih workspace di pemilih di sisi kanan.

## Membuka Terminal

Untuk mendapat prompt shell di GNOME, jalankan aplikasi terminal grafis seperti GNOME Terminal. Beberapa caranya:

1. Dari Activities overview, pilih `Terminal` di dash, baik dari Favorites maupun lewat tombol Show Applications.
2. Ketik `terminal` pada kolom pencarian di bagian atas tampilan jendela.
3. Tekan `Alt` + `F2`, lalu ketik `gnome-terminal`.

Cara lain yang sudah dikenal adalah menekan `Super`, mengetik `Terminal`, lalu menekan Enter, atau mengklik kanan area folder di Files dan memilih `Open in Terminal` agar terminal langsung berada di direktori itu. Dari terminal yang sudah berjalan atau sesi SSH, perintah `gnome-terminal` membuka jendela baru. Untuk menentukan direktori awal:

```bash
gnome-terminal --working-directory="$HOME/lab"
```

Saat jendela terminal terbuka, prompt muncul untuk user yang menjalankannya. Judul jendela dan prompt menampilkan nama user, hostname, dan direktori kerja.

## Jenis sesi dan fitur jendela

Periksa apakah Anda berada di sesi grafis dengan pseudo-terminal atau di konsol teks:

```bash
echo "$XDG_SESSION_TYPE"
tty
echo "$TERM"
loginctl list-sessions
```

Contoh keluaran (nilai dapat berbeda):

```text
wayland
/dev/pts/0
xterm-256color
SESSION  UID USER     SEAT  TTY
      2 1000 student  seat0 tty1
```

Nilai `wayland` atau `x11` menandakan sesi grafis. Path `/dev/pts/0` adalah pseudo-terminal di dalam jendela Terminal, sedangkan konsol teks menampilkan `tty2`, `tty3`, dan seterusnya. Informasi ini berguna saat mendiagnosis layar atau sesi yang gagal dibuka.

Jendela terminal mendukung banyak tab. Pintasan yang sering dipakai:

- `Ctrl+Shift+T`: tab baru di jendela yang sama.
- `Ctrl+Shift+W`: menutup tab aktif.
- `Ctrl+Shift+C` dan `Ctrl+Shift+V`: menyalin dan menempel teks. Perlu diingat bahwa `Ctrl+C` di terminal mengirim sinyal interupsi ke proses yang berjalan, bukan menyalin.
- `Ctrl+Shift+F`: mencari teks dalam keluaran terminal.
- `Ctrl+Plus` dan `Ctrl+Minus`: memperbesar dan memperkecil ukuran huruf.

Menu Terminal juga menyediakan profil dan preferensi. Ukuran huruf yang nyaman serta skema warna yang kontras membuat keluaran panjang lebih mudah dibaca.

## Mengunci, logout, dan mematikan mesin

Kunci layar dari menu sistem di pojok kanan atas dengan tombol kunci, atau tekan `Super+L`. Layar juga terkunci otomatis setelah sesi grafis menganggur beberapa menit. Tirai kunci menampilkan waktu dan nama user; buka dengan menekan Enter, spasi, atau tombol mouse kiri, lalu masukkan password user. Untuk logout, pilih Power Off/Log Out, lalu Log Out dari menu sistem, dan konfirmasi pada dialog yang muncul.

Mematikan sistem memakai menu yang sama, Power Off/Log Out lalu Power Off, atau `Ctrl+Alt+Del`. Dialog menawarkan Cancel atau konfirmasi; bila tidak ada pilihan, sistem mati sendiri setelah 60 detik. Untuk reboot, pilih Restart dengan alur dan batas waktu yang sama.

> [!NOTE]
> Bila desktop gagal dimuat karena masalah grafis, konsol teks di tty lain tetap tersedia. Tekan `Ctrl+Alt+F2` untuk masuk ke sana dan lakukan diagnosis dari command line.

Untuk pekerjaan sehari-hari, buka terminal dari direktori kerja yang benar dan pakai tab untuk memisahkan tugas, misalnya satu tab lokal dan satu tab untuk `ssh servera.lab.example.com`. Tutup tab yang tidak dipakai. Keluaran panjang sebaiknya dialihkan ke file atau dibaca lewat `less`:

```bash
journalctl -u sshd --no-pager | less
```

Tekan `q` untuk keluar dari `less`, lalu `exit` untuk keluar dari shell.

## Rujukan

GNOME Help (`yelp`), dokumen *Visual Overview of GNOME* lewat `yelp help:gnome-help/shell-introduction`, dan https://forty.gnome.org/

## Checklist

- [ ] Saya dapat membuka Terminal dari Activities, kolom pencarian, `Alt` + `F2`, dan menu Files.
- [ ] Saya mengenal bilah atas, dash, tampilan jendela, pemilih workspace, dan baki pesan.
- [ ] Saya dapat berpindah workspace dan memakai keyboard di layar saat pintasan tertangkap browser.
- [ ] Saya dapat memeriksa jenis sesi dengan `echo "$XDG_SESSION_TYPE"` dan `tty`.
- [ ] Saya mengetahui pintasan tab, salin, dan tempel terminal.
- [ ] Saya dapat mengunci layar, logout, mematikan, dan me-reboot lewat menu sistem.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Guided Exercise: Mengakses Command Line dari Desktop](/system-administration/009-guided-exercise-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
