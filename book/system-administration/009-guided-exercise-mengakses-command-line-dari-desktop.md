# Guided Exercise: Mengakses Command Line dari Desktop

Latihan ini memandu Anda membuka terminal dari GNOME, memeriksa sesi, berpindah ke konsol teks, dan kembali ke desktop. Kerjakan di `workstation.lab.example.com` sebagai user `student`.

## Tujuan dan persiapan

Pastikan Anda dapat login ke desktop GNOME dengan akun `student` dan mengetahui password akun tersebut. Anda juga membutuhkan akses konsol hypervisor untuk berpindah tty bila pintasan keyboard tertangkap host. Tidak ada perubahan konfigurasi sistem dalam latihan ini.

## Langkah 1: Login ke desktop GNOME

Nyalakan VM `workstation.lab.example.com` bila belum berjalan. Di layar login GNOME, pilih user `student`, masukkan password, lalu tekan Enter. Setelah desktop tampil, buka overview dengan menekan tombol `Super`.

## Langkah 2: Buka Terminal dari desktop

Ketik `Terminal` di overview, lalu tekan Enter. Jendela Terminal terbuka dengan prompt di direktori home. Di dalamnya, periksa identitas dan direktori kerja:

```bash
whoami
hostname
pwd
echo "$XDG_SESSION_TYPE"
tty
```

Contoh output (nilai dapat berbeda):

```text
student
workstation.lab.example.com
/home/student
wayland
/dev/pts/0
```

Pastikan `tty` menampilkan `/dev/pts/...`, bukan `tty2`. Itu tanda Anda berada di terminal grafis.

## Langkah 3: Uji tab dan salin tempel

Tekan `Ctrl+Shift+T` untuk membuka tab kedua. Di tab baru, jalankan:

```bash
printf 'baris satu\nbaris dua\n'
```

Pilih teks output dengan mouse, tekan `Ctrl+Shift+C`, lalu di tab pertama tekan `Ctrl+Shift+V`. Hapus tab kedua dengan `Ctrl+Shift+W` atau perintah `exit`.

## Langkah 4: Berpindah ke konsol teks dan kembali

Dari tab pertama, jalankan `who`, lalu tekan `Ctrl+Alt+F2` untuk berpindah ke konsol teks. Di VM, gunakan menu keyboard hypervisor bila kombinasi itu tidak berpengaruh. Login kembali sebagai `student`, lalu jalankan:

```bash
tty
whoami
```

Contoh output:

```text
/dev/tty2
student
```

Tekan `exit`, lalu kembali ke desktop dengan `Ctrl+Alt+F1`. Buka kembali aplikasi Terminal dan pastikan tab sebelumnya masih ada.

## Kriteria verifikasi

Latihan selesai jika:

- Anda berhasil membuka Terminal dari GNOME dan menjalankan `whoami`, `hostname`, `pwd`.
- `echo "$XDG_SESSION_TYPE"` menampilkan `wayland` atau `x11`.
- `tty` di terminal grafis menampilkan `/dev/pts/...` dan di konsol teks menampilkan `/dev/tty2`.
- Anda dapat membuka tab baru, menyalin teks, menutup tab, dan kembali ke desktop.

Verifikasi akhir:

```bash
whoami; hostname; echo "$XDG_SESSION_TYPE"
```

> [!WARNING]
> Saat berada di konsol teks, jangan menjalankan `startx` atau mengubah layanan display manager. Kembali ke desktop dengan `Ctrl+Alt+F1`, bukan dengan mematikan mesin.

## Pembersihan dan pemulihan

Tutup tab Terminal tambahan dengan `exit`. Logout dari konsol teks sudah dilakukan di Langkah 4. Latihan ini tidak mengubah file atau konfigurasi, jadi tidak ada rollback yang diperlukan. Jika layar desktop tidak kembali, pulihkan konsol hypervisor atau reboot VM melalui menu grafis.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Mengakses Command Line dari Desktop](/system-administration/008-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
