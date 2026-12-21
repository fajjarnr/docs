# Guided Exercise: Mengakses Command Line dari Desktop

Latihan ini memandu Anda masuk lewat display manager grafis, memakai desktop GNOME 40 yang menjadi bawaan RHEL 9, menjalankan perintah di jendela terminal, lalu berpindah ke konsol teks dan kembali. Kerjakan di `workstation.lab.example.com` sebagai user `student`.

## Tujuan dan persiapan

Hasil yang diharapkan: Anda dapat login memakai lingkungan GNOME 40 dan menjalankan perintah dari prompt shell di program terminal. Siapkan akun `student` beserta passwordnya dan akses konsol hypervisor untuk berpindah tty bila pintasan keyboard tertangkap host. Latihan ini tidak mengubah konfigurasi sistem permanen, kecuali password sementara yang dikembalikan di akhir.

## Langkah 1: Masuk ke desktop GNOME

Bila VM `workstation.lab.example.com` masih mati, nyalakan dulu. Pada layar login GNOME, klik akun `student` dan isi kolom password dengan `student`, lalu tekan Enter. Begitu desktop tampil, buka Activities overview, baik dengan menekan tombol `Super` maupun dengan mengklik Activities di sudut kiri atas.

## Langkah 2: Ubah password dan uji login ulang

Di jendela Terminal, jalankan `passwd` untuk mengganti kata sandi akun `student` dari `student` menjadi `55TurnK3y`:

```console
[student@workstation ~]$ passwd
Changing password for user student.
Current password: student
New password: 55TurnK3y
Retype new password: 55TurnK3y
passwd: all authentication tokens updated successfully.
```

Untuk memastikan password baru berfungsi, logout dari sesi grafis. Buka menu sistem di sudut kanan atas, pilih Power Off/Log Out lalu Log Out, dan setujui dialog konfirmasinya. Kembali di layar login, pilih akun `student` dan ketik `55TurnK3y`.

> [!IMPORTANT]
> Catat password awal `student` sebelum mengubahnya, karena tidak ada skrip `finish` yang memulihkannya. Anda harus mengembalikan password ke `student` secara manual di bagian pembersihan di akhir latihan.

## Langkah 3: Kunci dan buka layar

Kunci layar lewat tombol Lock di menu sistem sudut kanan atas. Layar terkunci akan menampilkan waktu beserta nama user. Untuk membukanya lagi, tekan Enter, isi kolom password dengan `55TurnK3y`, lalu tekan Enter sekali lagi.

## Langkah 4: Buka Terminal dan periksa sesi

Ketik `Terminal` di overview lalu tekan Enter. Jendela Terminal terbuka dengan prompt di direktori home. Di dalamnya, periksa identitas dan direktori kerja:

```bash
whoami
hostname
pwd
echo "$XDG_SESSION_TYPE"
tty
```

Contoh keluaran (nilai dapat berbeda):

```text
student
workstation.lab.example.com
/home/student
wayland
/dev/pts/0
```

Nilai `wayland` atau `x11` menandakan sesi grafis. Path `/dev/pts/...` menunjukkan pseudo-terminal di dalam jendela Terminal, bukan `tty2`.

## Langkah 5: Uji tab dan salin tempel

Tekan `Ctrl+Shift+T` untuk membuka tab kedua. Di tab baru, jalankan:

```bash
printf 'baris satu\nbaris dua\n'
```

Pilih teks keluaran dengan mouse, tekan `Ctrl+Shift+C`, lalu pindah ke tab pertama dan tekan `Ctrl+Shift+V`. Tutup tab kedua dengan `Ctrl+Shift+W` atau perintah `exit`.

## Langkah 6: Uji menu daya tanpa mematikan mesin

Mesin tidak boleh benar-benar mati pada langkah ini. Buka menu sistem di sudut kanan atas, pilih Power Off/Log Out lalu Power Off, dan hentikan proses di dialog konfirmasi dengan mengklik Cancel. Setelah itu Anda tetap mengetahui jalannya tanpa mematikan VM.

## Langkah 7: Berpindah ke konsol teks dan kembali

Dari tab pertama, jalankan `who`, lalu tekan `Ctrl+Alt+F2` untuk berpindah ke konsol teks. Di VM, gunakan menu keyboard hypervisor bila kombinasi itu tidak berpengaruh. Login sebagai `student`, lalu jalankan:

```bash
tty
whoami
```

Contoh keluaran:

```text
/dev/tty2
student
```

Ketik `exit`, lalu kembali ke desktop dengan `Ctrl+Alt+F1`. Buka Terminal lagi dan pastikan tab sebelumnya masih ada.

## Kriteria verifikasi

Latihan selesai bila:

- Login ke desktop berhasil dengan `student` dan password `55TurnK3y`.
- Terminal terbuka dari GNOME dan `whoami`, `hostname`, `pwd` menampilkan identitas yang benar.
- `echo "$XDG_SESSION_TYPE"` menampilkan `wayland` atau `x11`.
- `tty` di terminal grafis menampilkan `/dev/pts/...` dan di konsol teks menampilkan `/dev/tty2`.
- Tab baru, salin tempel, penutupan tab, kunci layar, dan dialog daya sudah diuji tanpa mematikan mesin.

Verifikasi akhir:

```bash
whoami; hostname; echo "$XDG_SESSION_TYPE"
```

> [!WARNING]
> Saat berada di konsol teks, jangan menjalankan `startx` atau mengubah layanan display manager. Kembali ke desktop dengan `Ctrl+Alt+F1`, bukan dengan mematikan mesin.

## Pembersihan dan pemulihan

Tutup tab Terminal tambahan dengan `exit`. Logout dari konsol teks sudah dilakukan di Langkah 7. Kembali ke home directory `student`, lalu kembalikan passwordnya ke nilai awal:

```console
[student@workstation ~]$ cd ~
[student@workstation ~]$ passwd
Current password: 55TurnK3y
New password: student
Retype new password: student
passwd: all authentication tokens updated successfully.
```

Latihan tidak mengubah file lain, jadi tidak ada rollback tambahan. Bila layar desktop tidak kembali, gunakan konsol hypervisor atau reboot VM lewat menu grafis.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Mengakses Command Line dari Desktop](/system-administration/008-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
