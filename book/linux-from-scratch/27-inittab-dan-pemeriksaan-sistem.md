# Locale, input, inittab, dan pemeriksaan konfigurasi

Bab 9 bagian akhir mengatur bahasa, terminal, shell, dan proses init. Di akhir bab, sistem sudah memiliki konfigurasi dasar yang cukup untuk boot ke login prompt.

## Locale

Locale mengatur bahasa pesan, format angka, tanggal, mata uang, dan urutan alfabet. Glibc mendukung banyak locale. Daftar locale yang terpasang dapat dilihat dengan:

```bash
locale -a
```

Buku menyarankan memilih locale yang tersedia dan mengujinya sebelum dimasukkan ke profil. Contoh untuk locale Inggris:

```bash
LC_ALL=en_US.UTF-8 locale charmap
LC_ALL=en_US.UTF-8 locale language
```

Jika perintah menghasilkan error `Cannot set LC_* to default locale`, locale belum terpasang atau nama charset tidak kanonik. Pilih locale lain atau buat dengan `localedef`, lalu uji lagi.

Setelah locale dipilih, tambahkan ke `/etc/profile` agar semua user login memakainya. Contoh:

```bash
cat >> /etc/profile << "EOF"
export LANG=en_US.UTF-8
EOF
```

Buku juga membuat `/etc/profile` yang memuat konfigurasi locale, prompt, dan variabel umum. Periksa isi file tersebut agar sesuai locale dan bahasa yang Anda pilih.

## `/etc/inputrc`

Readline dipakai Bash dan banyak program untuk membaca input baris. File `/etc/inputrc` mengatur pemetaan tombol, perilaku bell, dan dukungan input 8-bit. Buku menyediakan konfigurasi default yang mengaktifkan mode scroll horizontal, meta input, serta tombol Home, End, Delete, dan Page Up/Down untuk konsol dan terminal.

Jika Anda ingin pengaturan khusus per user, buat `~/.inputrc`; file ini menimpa pengaturan global. Hati-hati: komentar di `/etc/inputrc` tidak boleh berada di baris yang sama dengan perintah.

## `/etc/shells`

File `/etc/shells` berisi daftar shell login yang valid. Program seperti `chsh` dan FTP daemon memeriksa file ini.

```text
# Begin /etc/shells
/bin/sh
/bin/bash
# End /etc/shells
```

Tambahkan path shell lain jika Anda memasang shell tambahan lewat BLFS.

## `/etc/inittab` dan SysVinit

Saat kernel selesai inisialisasi, program pertama yang dijalankan sebagai PID 1 adalah `/sbin/init`. SysVinit membaca `/etc/inittab` untuk mengetahui runlevel default dan aksi yang harus dijalankan.

Buku membuat `/etc/inittab` dengan isi seperti:

```ini
# Begin /etc/inittab
id:3:initdefault:

si::sysinit:/etc/rc.d/init.d/rc S

l0:0:wait:/etc/rc.d/init.d/rc 0
l1:S1:wait:/etc/rc.d/init.d/rc 1
l2:2:wait:/etc/rc.d/init.d/rc 2
l3:3:wait:/etc/rc.d/init.d/rc 3
l4:4:wait:/etc/rc.d/init.d/rc 4
l5:5:wait:/etc/rc.d/init.d/rc 5
l6:6:wait:/etc/rc.d/init.d/rc 6

ca:12345:ctrlaltdel:/sbin/shutdown -t1 -a -r now

su:S06:once:/sbin/sulogin
s1:1:respawn:/sbin/sulogin

1:2345:respawn:/sbin/agetty --noclear tty1 9600
2:2345:respawn:/sbin/agetty tty2 9600
3:2345:respawn:/sbin/agetty tty3 9600
4:2345:respawn:/sbin/agetty tty4 9600
5:2345:respawn:/sbin/agetty tty5 9600
6:2345:respawn:/sbin/agetty tty6 9600
# End /etc/inittab
```

Arti baris penting:

- `id:3:initdefault:` menjadikan runlevel 3 default: multi-user dengan jaringan.
- `si::sysinit:` menjalankan `rc S` untuk bootscript awal.
- Baris `l0` sampai `l6` menjalankan `rc` untuk tiap runlevel.
- `ca` menangani Ctrl+Alt+Del dengan shutdown dan reboot.
- `su` dan `s1` menjalankan `sulogin` untuk single-user mode.
- Baris `1` sampai `6` menjalankan `agetty` pada tty1 sampai tty6.

Runlevel LFS:

| Runlevel | Fungsi |
| --- | --- |
| 0 | Halt |
| 1 | Single-user |
| 2 | Dicadangkan, setara 3 |
| 3 | Multi-user dengan jaringan |
| 4 | Dicadangkan, setara 3 |
| 5 | Biasanya untuk login grafis |
| 6 | Reboot |

Berpindah runlevel dilakukan dengan `init <n>`, misalnya `init 6` untuk reboot atau `init 0` untuk halt.

## `/etc/sysconfig/rc.site` dan syslog

`/etc/sysconfig/rc.site` berisi parameter opsional untuk bootscript. Nilai default sebagian besar dikomentari. Contoh pengaturan yang berguna:

- `IPROMPT=yes` untuk prompt interaktif saat boot.
- `OMIT_UDEV_SETTLE=y` atau `OMIT_UDEV_RETRY_SETTLE=y` untuk mempercepat boot pada sistem sederhana.
- `VERBOSE_FSCK=y` untuk menampilkan kemajuan fsck.
- `FASTBOOT=y` untuk melewati fsck saat reboot, tidak disarankan permanen.
- `SKIPTMPCLEAN=y` untuk melewati pembersihan `/tmp` saat boot.
- `UTC=1` untuk jam hardware UTC, dan `KEYMAP`/`FONT` untuk konsol.
- `SYSKLOGD_PARMS` untuk opsi syslogd.

Buat `/etc/syslog.conf` sesuai halaman buku agar pesan kernel dan layanan masuk ke `/var/log/messages` dan file lain yang diinginkan. Tanpa konfigurasi ini, sysklogd tidak tahu file output mana yang harus ditulis.

## Pemeriksaan sebelum bab 10

Sebelum lanjut ke kernel dan GRUB, periksa konfigurasi minimal:

```bash
ls -l /etc/fstab /etc/inittab /etc/passwd /etc/group
ls -l /etc/sysconfig/ifconfig.* /etc/resolv.conf /etc/hostname /etc/hosts
ls -l /etc/inputrc /etc/shells /etc/profile
ls -l /etc/syslog.conf /etc/sysconfig/rc.site
```

Pastikan tidak ada file penting yang kosong atau salah nama. Periksa juga bahwa `/sbin/init` ada dan merupakan biner SysVinit.

## Ringkasan

Locale, inputrc, shells, inittab, rc.site, dan syslog menentukan perilaku sistem setelah login prompt muncul. Bagian ini terasa administratif, tetapi kesalahan kecil seperti nama antarmuka atau baris inittab yang salah bisa membuat boot berhenti. Periksa semua file sebelum membuat kernel dan bootloader.

Daftar periksa singkat:

- [ ] Locale sudah dipilih, diuji, dan ditambahkan ke `/etc/profile`.
- [ ] `/etc/inputrc` dan `/etc/shells` sudah dibuat.
- [ ] `/etc/inittab` ada dengan runlevel default 3 dan agetty di tty1-tty6.
- [ ] `/etc/syslog.conf` sudah dikonfigurasi.
- [ ] `/etc/sysconfig/rc.site` sesuai kebutuhan.
- [ ] Semua file konfigurasi jaringan dan identitas sudah diperiksa.
