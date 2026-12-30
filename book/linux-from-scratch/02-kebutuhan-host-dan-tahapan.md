# Kebutuhan host dan tahapan build

Host Linux yang sudah berjalan adalah alat untuk membangun sistem target. Host menyediakan compiler, shell, dan utilitas dasar untuk memulai, tetapi sistem yang dihasilkan harus mandiri. Bab ini merangkum syarat minimum host LFS 12.4 dan aturan melanjutkan build setelah jeda.

## Kebutuhan perangkat keras

Buku LFS 12.4 menyarankan:

- Minimal **empat core CPU**.
- Minimal **8 GB RAM**.

Sistem lebih tua masih bisa dipakai, tetapi waktu build akan jauh lebih lama. Kompilasi paralel seperti GCC atau kernel bisa memakai memori besar per job. Jika RAM terbatas, kurangi jumlah job, misalnya `make -j2`, alih-alih memaksa `-j$(nproc)`.

## Perangkat lunak minimum

Host membutuhkan versi minimum berikut:

| Tool | Versi minimum | Catatan |
| --- | --- | --- |
| Bash | 3.2 | `/bin/sh` harus symlink atau hard link ke Bash |
| Binutils | 2.13.1 | Versi di atas 2.45 belum diuji |
| Bison | 2.7 | `/usr/bin/yacc` harus menunjuk ke Bison atau skrip pembungkusnya |
| Coreutils | 8.1 | |
| Diffutils | 2.8.1 | |
| Findutils | 4.2.31 | |
| Gawk | 4.0.1 | `/usr/bin/awk` harus menunjuk ke Gawk |
| GCC dan G++ | 5.4 | Versi di atas 15.2.0 belum diuji; header C dan C++ harus tersedia |
| Grep | 2.5.1a | |
| Gzip | 1.3.12 | |
| Linux kernel | 5.4 | Harus mendukung UNIX 98 PTY (`CONFIG_UNIX98_PTYS=y`) |
| M4 | 1.4.10 | |
| Make | 4.0 | |
| Patch | 2.5.4 | |
| Perl | 5.8.8 | |
| Python | 3.4 | |
| Sed | 4.1.5 | |
| Tar | 1.22 | |
| Texinfo | 5.0 | |
| Xz | 5.0.0 | |

Distribusi modern biasanya memisahkan header pengembangan ke paket `<nama>-dev` atau `<nama>-devel`. Pasang paket tersebut jika belum ada, misalnya `gcc`, `g++`, `make`, `libc6-dev`, `texinfo`, dan `bison`.

Batas atas versi juga penting: Binutils di atas 2.45 dan GCC di atas 15.2.0 tidak disarankan karena belum diuji dengan buku 12.4. Turunkan versi atau gunakan host lain jika memungkinkan.

## Memeriksa host dengan version-check.sh

Buku LFS menyediakan skrip `version-check.sh` yang memeriksa versi tool, alias, kernel, dukungan PTY, dan kemampuan `g++` mengompilasi program sederhana. Jalankan skrip itu dari buku resmi, lalu perbaiki semua baris `ERROR` sebelum memulai.

Pemeriksaan manual yang berguna:

```bash
bash --version
gcc --version
g++ --version
ld --version
make --version
uname -r
ls -l /bin/sh /usr/bin/awk /usr/bin/yacc
```

Pastikan symlink berikut benar:

```bash
# Periksa tujuan symlink sebelum mengubahnya
ls -l /bin/sh /usr/bin/awk /usr/bin/yacc
```

- `/bin/sh` harus menunjuk ke `/bin/bash`.
- `/usr/bin/awk` harus menunjuk ke `gawk`.
- `/usr/bin/yacc` harus menunjuk ke `bison` atau skrip kecil yang menjalankan Bison.

Kernel minimal 5.4 dipilih karena Glibc di LFS dibangun dengan `--enable-kernel=5.4`. Jika host memakai kernel lebih lama, Glibc membutuhkan workaround tambahan dan hasilnya sedikit lebih besar. Host juga harus memiliki `devpts` yang ter-mount di `/dev/pts` dan `/dev/ptmx` yang tersedia agar test suite tidak gagal karena kehabisan pseudo terminal.

## Membangun LFS dalam tahapan

LFS sebenarnya dirancang dibangun dalam satu sesi, tetapi Anda tidak harus menyelesaikannya tanpa berhenti. Yang penting, setiap kali melanjutkan, ulangi persiapan yang sesuai dengan bab yang sedang dikerjakan:

- **Bab 1-4.** Perintah berjalan di host sebagai root. Pastikan `$LFS` diset untuk root sebelum menjalankan perintah yang membutuhkannya.
- **Bab 5-6.** Partisi `$LFS` harus ter-mount. Semua perintah dijalankan sebagai user `lfs`, biasanya dimulai dengan `su - lfs`.
- **Bab 7-10.** Partisi `$LFS` harus ter-mount. Operasi awal bab 7 dijalankan sebagai root dengan `$LFS` diset. Virtual filesystem harus di-mount ulang sebelum masuk chroot. Di dalam chroot, variabel `$LFS` tidak lagi dipakai.

Jika Anda reboot di tengah bab 5-6, mount ulang partisi target lalu masuk sebagai `lfs`. Jika reboot di bab 7 atau sesudahnya, mount ulang partisi target dan virtual filesystem, lalu masuk kembali ke chroot dengan perintah dari bab 7. Jangan melanjutkan build bab 8 di host secara langsung.

## Jebakan yang sering muncul

1. **Salah user.** Menjalankan bab 5-6 sebagai root dapat menimpa file host. Selalu periksa `whoami` dan prompt sebelum menjalankan blok perintah.
2. **Environment host terbawa.** Membuka shell baru sebagai root atau `lfs` tanpa login shell membuat `PATH`, `$LFS`, atau `LFS_TGT` tidak termuat. Gunakan `su - lfs` dan periksa `echo $LFS`.
3. **Symlink host salah.** Distribusi yang memakai `dash` sebagai `/bin/sh` atau `mawk` sebagai `awk` bisa gagal di skrip build. Perbaiki symlink sebelum mulai.
4. **devpts tidak tersedia.** Test suite GCC dan Binutils bisa gagal massal karena tidak bisa membuat pseudo terminal. Periksa mount `devpts` di host.
5. **Kernel terlalu lama.** Host dengan kernel di bawah 5.4 tidak didukung oleh konfigurasi Glibc buku 12.4.
6. **RAM tidak cukup.** `make -j` dengan banyak core bisa memicu OOM killer. Kurangi job atau tambah swap.

## Ringkasan

Host adalah alat, bukan bagian dari sistem yang dibangun. Penuhi versi minimum, pastikan symlink dan PTY benar, dan ingat aturan user serta mount untuk setiap rentang bab. Periksa ulang semuanya sebelum memulai bab 5 agar kegagalan tidak baru terlihat di tengah build.

Daftar periksa singkat:

- [ ] Host memiliki minimal 4 core dan 8 GB RAM, atau saya siap menunggu lebih lama.
- [ ] Semua tool memenuhi versi minimum LFS 12.4.
- [ ] `/bin/sh` menunjuk ke Bash, `awk` ke Gawk, dan `yacc` ke Bison.
- [ ] Kernel host minimal 5.4 dan mendukung UNIX 98 PTY.
- [ ] Saya tahu user dan langkah mount yang harus diulang setelah reboot.
