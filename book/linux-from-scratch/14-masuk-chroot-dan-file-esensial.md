# Masuk chroot dan membuat file esensial

Setelah virtual filesystem siap, Anda masuk ke lingkungan chroot. Root filesystem proses diubah menjadi `$LFS`, sehingga semua perintah hanya melihat sistem target. Bab ini membahas perintah chroot, struktur direktori FHS, dan file identitas minimum yang harus ada sebelum paket bab 8 dibangun.

## Masuk ke chroot

Sebagai root di host, jalankan perintah dari buku:

```bash
chroot "$LFS" /usr/bin/env -i   \
    HOME=/root                  \
    TERM="$TERM"                \
    PS1='(lfs chroot) \u:\w\$ ' \
    PATH=/usr/bin:/usr/sbin     \
    MAKEFLAGS="-j$(nproc)"      \
    TESTSUITEFLAGS="-j$(nproc)" \
    /bin/bash --login
```

Penjelasan:

- `env -i` menghapus seluruh environment host.
- `HOME=/root`, `TERM`, `PS1`, dan `PATH` diset ulang di dalam chroot.
- `PATH=/usr/bin:/usr/sbin` tidak menyertakan `/tools/bin`, karena cross-toolchain sementara sudah tidak dipakai di dalam chroot.
- `MAKEFLAGS` dan `TESTSUITEFLAGS` menentukan jumlah job build dan test suite. Sesuaikan `$(nproc)` bila RAM terbatas.
- `/bin/bash --login` menjalankan Bash login di dalam chroot.

Setelah masuk, prompt berubah. Jika muncul pesan `I have no name!`, itu normal: `/etc/passwd` belum dibuat. Anda tetap bisa bekerja sebagai root.

Mulai titik ini, variabel `$LFS` tidak lagi relevan di dalam chroot. Semua path relatif terhadap root chroot, yaitu partisi target.

## Membuat struktur direktori FHS

Buku bab 7.5 membuat direktori root dan subdirektori yang mengikuti Filesystem Hierarchy Standard.

Direktori tingkat atas:

```bash
mkdir -pv /{boot,home,mnt,opt,srv}
```

Direktori di bawah `/etc`, `/usr`, `/var`, dan lainnya:

```bash
mkdir -pv /etc/{opt,sysconfig}
mkdir -pv /lib/firmware
mkdir -pv /media/{floppy,cdrom}
mkdir -pv /usr/{,local/}{include,src}
mkdir -pv /usr/lib/locale
mkdir -pv /usr/local/{bin,lib,sbin}
mkdir -pv /usr/{,local/}share/{color,dict,doc,info,locale,man}
mkdir -pv /usr/{,local/}share/{misc,terminfo,zoneinfo}
mkdir -pv /usr/{,local/}share/man/man{1..8}
mkdir -pv /var/{cache,local,log,mail,opt,spool}
mkdir -pv /var/lib/{color,misc,locate}

ln -sfv /run /var/run
ln -sfv /run/lock /var/lock

install -dv -m 0750 /root
install -dv -m 1777 /tmp /var/tmp
```

Detail yang perlu dipahami:

- `/root` diberi mode `0750` agar tidak bisa dimasuki sembarang user.
- `/tmp` dan `/var/tmp` diberi mode `1777`, yaitu izin tulis untuk semua plus sticky bit, sehingga user tidak bisa menghapus file milik orang lain.
- `/var/run` dan `/var/lock` diarahkan ke `/run` dan `/run/lock`, sesuai sistem modern.
- Jangan membuat `/usr/lib64`. LFS sengaja tidak memakainya.

## Membuat file esensial

### `/etc/mtab`

Aplikasi lama mengharapkan `/etc/mtab`. Kernel modern mengekspos daftar mount lewat `/proc`. Buat symlink:

```bash
ln -sv /proc/self/mounts /etc/mtab
```

### `/etc/hosts`

Buat file hosts dasar. Beberapa test suite dan konfigurasi Perl membutuhkannya.

```bash
cat > /etc/hosts << "EOF"
127.0.0.1  localhost $(hostname)
::1        localhost
EOF
```

### `/etc/passwd` dan `/etc/group`

File akun minimum membuat root dan beberapa akun sistem dikenali:

```bash
cat > /etc/passwd << "EOF"
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/dev/null:/usr/bin/false
daemon:x:6:6:Daemon User:/dev/null:/usr/bin/false
messagebus:x:18:18:D-Bus Message Daemon User:/run/dbus:/usr/bin/false
uuidd:x:80:80:UUID Generation Daemon User:/dev/null:/usr/bin/false
nobody:x:65534:65534:Unprivileged User:/dev/null:/usr/bin/false
EOF
```

```bash
cat > /etc/group << "EOF"
root:x:0:
bin:x:1:daemon
sys:x:2:
kmem:x:3:
tape:x:4:
tty:x:5:
daemon:x:6:
floppy:x:7:
disk:x:8:
lp:x:9:
dialout:x:10:
audio:x:11:
video:x:12:
utmp:x:13:
cdrom:x:15:
adm:x:16:
messagebus:x:18:
input:x:24:
mail:x:34:
kvm:x:61:
uuidd:x:80:
wheel:x:97:
users:x:999:
nogroup:x:65534:
EOF
```

Grup dan GID di atas bukan standar ketat. Sebagian dibutuhkan aturan udev di bab 9, sebagian dipakai test suite, dan GID 5 untuk `tty` konsisten dengan opsi `devpts`.

Password root yang sebenarnya diatur nanti di bab 9 atau 10 dengan `passwd`.

### User sementara `tester`

Beberapa test suite membutuhkan user biasa:

```bash
echo "tester:x:101:101::/home/tester:/bin/bash" >> /etc/passwd
echo "tester:x:101:" >> /etc/group
install -o tester -d /home/tester
```

Akun ini dihapus di akhir bab 8 setelah test suite selesai.

### File log

Program `login`, `agetty`, dan `init` tidak akan menulis log jika filenya belum ada:

```bash
touch /var/log/{btmp,lastlog,faillog,wtmp}
chgrp -v utmp /var/log/lastlog
chmod -v 664  /var/log/lastlog
chmod -v 600  /var/log/btmp
```

`/var/log/lastlog` mencatat login terakhir per user, `wtmp` mencatat login dan logout, `btmp` mencatat percobaan login gagal. `/run/utmp` dibuat dinamis oleh bootscript.

## Menyegarkan shell

Setelah `/etc/passwd` ada, jalankan shell login baru agar prompt menampilkan nama:

```bash
exec /usr/bin/bash --login
```

## Ringkasan

Masuk chroot mengisolasi seluruh pekerjaan berikutnya ke dalam partisi target. Struktur direktori FHS dan file identitas dasar harus lengkap sebelum paket bab 8 dibangun karena skrip build dan test suite bergantung padanya. Dua file yang sering terlewat adalah `/etc/hosts` dan file log di `/var/log`.

Daftar periksa singkat:

- [ ] Saya berada di dalam chroot dan prompt menunjukkan `(lfs chroot)`.
- [ ] Struktur direktori FHS sudah dibuat termasuk izin `/root`, `/tmp`, dan `/var/tmp`.
- [ ] `/var/run` dan `/var/lock` mengarah ke `/run`.
- [ ] `/etc/mtab`, `/etc/hosts`, `/etc/passwd`, dan `/etc/group` sudah ada.
- [ ] User `tester` dan file log dasar sudah dibuat.
- [ ] `/usr/lib64` tidak dibuat.
