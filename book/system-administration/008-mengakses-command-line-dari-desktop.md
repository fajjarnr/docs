# Mengakses Command Line dari Desktop

Di RHEL 9 dengan GNOME, command line tetap tersedia tanpa meninggalkan lingkungan grafis. Pelajaran ini membahas cara membuka terminal dari desktop, mengenali jenis sesi, dan memakai fitur terminal grafis untuk bekerja lebih nyaman.

## Membuka aplikasi Terminal

GNOME di RHEL 9 menyediakan aplikasi Terminal (`gnome-terminal`). Ada tiga cara membukanya:

1. Tekan tombol `Super`, ketik `Terminal`, lalu tekan Enter.
2. Buka aplikasi Files, klik kanan area folder, lalu pilih `Open in Terminal`. Terminal terbuka langsung di direktori tersebut.
3. Dari terminal yang sudah berjalan atau sesi SSH, jalankan `gnome-terminal` untuk membuka jendela baru.

Anda juga dapat membuka terminal di direktori tertentu dari command line:

```bash
gnome-terminal --working-directory="$HOME/lab"
```

Terminal grafis tetap menjalankan shell yang sama dengan konsol teks, yaitu Bash. Perbedaannya hanya ada pada lapisan tampilan: terminal berjalan di dalam jendela desktop, sedangkan konsol teks berjalan di tty tanpa grafis.

## Mengenali jenis sesi

Setelah terminal terbuka, periksa apakah Anda berada di sesi grafis dan terminal semu atau di konsol teks:

```bash
echo "$XDG_SESSION_TYPE"
tty
echo "$TERM"
loginctl list-sessions
```

Contoh output (nilai dapat berbeda):

```text
wayland
/dev/pts/0
xterm-256color
SESSION  UID USER     SEAT  TTY
      2 1000 student  seat0 tty1
```

Nilai `wayland` atau `x11` pada `XDG_SESSION_TYPE` menandakan sesi grafis, dan `/dev/pts/0` adalah pseudo-terminal di dalam jendela Terminal. Konsol teks menampilkan `tty2`, `tty3`, dan seterusnya. Informasi ini berguna saat mendiagnosis masalah layar atau sesi yang tidak dapat dibuka.

## Fitur terminal grafis

Terminal GNOME mendukung banyak tab dan jendela dalam satu proses. Gunakan menu atau pintasan berikut:

- `Ctrl+Shift+T`: membuka tab baru di jendela yang sama.
- `Ctrl+Shift+W`: menutup tab aktif.
- `Ctrl+Shift+C` dan `Ctrl+Shift+V`: menyalin dan menempelkan teks. Ingat bahwa `Ctrl+C` di terminal berarti mengirim sinyal interupsi ke proses yang berjalan.
- `Ctrl+Shift+F`: mencari teks di dalam output terminal.
- `Ctrl+Plus` dan `Ctrl+Minus`: memperbesar dan memperkecil ukuran huruf.

Menu Terminal juga menyediakan profil dan preferensi. Untuk keperluan administrasi, ukuran huruf yang nyaman dan skema warna yang kontras membuat output panjang lebih mudah dibaca.

> [!NOTE]
> Jika desktop tidak dapat dimuat karena masalah grafis, konsol teks pada tty lain tetap tersedia. Tekan `Ctrl+Alt+F2` untuk masuk ke sana dan diagnosis dari command line.

## Terminal sebagai alat kerja

Biasakan membuka terminal dari direktori kerja yang benar, memakai tab untuk memisahkan tugas (misalnya satu tab untuk workstation dan satu tab untuk `ssh servera.lab.example.com`), dan menutup tab yang tidak dipakai. Untuk perintah yang menghasilkan output panjang, gunakan `less` atau alihkan ke file agar tidak memenuhi tab.

```bash
journalctl -u sshd --no-pager | less
```

Untuk keluar dari `less`, tekan `q`. Untuk keluar dari shell, ketik `exit`.

## Checklist

- [ ] Saya dapat membuka Terminal dari Activities dan dari menu Files.
- [ ] Saya dapat memeriksa jenis sesi dengan `echo "$XDG_SESSION_TYPE"` dan `tty`.
- [ ] Saya mengetahui pintasan salin dan tempel terminal (`Ctrl+Shift+C`, `Ctrl+Shift+V`).
- [ ] Saya dapat membuka tab baru dan menutupnya dengan benar.
- [ ] Saya tahu cara kembali ke konsol teks bila desktop bermasalah.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Guided Exercise: Mengakses Command Line dari Desktop](/system-administration/009-guided-exercise-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
