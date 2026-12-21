# Kebiasaan Kerja dan Pencatatan di Lab RHEL

Di lab, kecepatan bukan tujuan utama. Yang lebih penting adalah bisa mengulang konfigurasi yang berhasil dan tahu cara kembali saat perubahan gagal. Kebiasaan mencatat membuat hasil percobaan tidak hilang bersama riwayat shell yang tertutup.

## Catatan yang bisa diulang

Buat direktori kerja dan satu catatan untuk setiap sesi. Catatan yang baik menjawab lima hal: tujuan, kondisi awal, perintah yang dijalankan, hasil yang terlihat, dan langkah untuk membatalkan perubahan. Gunakan format teks biasa agar mudah dicari dengan `grep`.

```bash
mkdir -p ~/lab
```

```text
Tanggal:
Host:
Tujuan:
Kondisi awal:
Perintah dan hasil:
Perubahan:
Verifikasi:
Cara kembali:
```

Simpan nama snapshot, nama host, dan nama repositori di catatan. Jangan pernah menulis password, token, atau activation key ke catatan maupun log terminal. Jika perintah gagal, catat pesan kesalahannya apa adanya sebelum mencoba perbaikan.

## Snapshot dan batas percobaan

Lakukan latihan di mesin virtual. Buat snapshot di hypervisor sebelum mengubah partisi, repositori, firewall, bootloader, atau konfigurasi SSH. Beri nama yang menjelaskan kondisi, misalnya `sebelum-ubah-repo`. Rollback snapshot jauh lebih cepat daripada memperbaiki sistem yang gagal boot.

Snapshot bukan backup data. File di dalam guest tetap bisa hilang jika disk virtual dihapus. Untuk perubahan kecil pada file konfigurasi, salin file aslinya dengan akhiran `.bak` dan catat path lengkapnya.

Jangan mematikan layanan jaringan atau mengubah aturan firewall dari sesi SSH tanpa akses konsol. Jika perubahan menyangkut SSH, uji konfigurasi dengan `sshd -t` sebelum restart dan siapkan jalur pemulihan lewat konsol.

## Merekam sesi terminal

Untuk merekam percobaan yang sulit diulang, gunakan `script`. Perintah ini membuat subshell dan menyimpan teks yang tampil di terminal ke sebuah file.

```bash
script -a ~/lab/sesi-$(date +%F_%H%M).log
```

Ketik `exit` untuk menghentikan perekaman dan kembali ke shell sebelumnya. Opsi `-a` menambahkan isi ke file yang sudah ada. Hindari merekam perintah yang meminta rahasia, dan ketahui bahwa aplikasi layar penuh seperti editor dapat menghasilkan log yang sulit dibaca.

Riwayat shell juga berguna, tetapi tidak boleh diandalkan sebagai catatan utama:

```bash
history | tail -20
```

Riwayat hanya menyimpan perintah, bukan output, dan bisa terpotong atau hilang. Periksa perintah dari riwayat sebelum menjalankannya ulang, terutama perintah yang menghapus file.

## Sebelum dan sesudah perubahan

Ambil gambaran singkat kondisi sistem sebelum mulai. Ini menjadi pembanding setelah perubahan.

```bash
hostnamectl status
cat /etc/os-release
dnf repolist
systemctl --failed
```

Setelah perubahan, jalankan pemeriksaan yang sama lalu bandingkan hasilnya. Untuk konfigurasi layanan, gunakan `systemctl status <layanan>` dan baca log dengan `journalctl -u <layanan>` bila perlu. Simpan ringkasan perbedaan di catatan, bukan seluruh output yang panjang.

Contoh output (nilai dapat berbeda):

```text
Static hostname: lab01
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
Kernel: Linux 5.14.0-503.el9.x86_64
Architecture: x86-64
```

```text
0 loaded units listed.
```

Output `systemctl --failed` yang kosong seperti di atas berarti tidak ada unit yang gagal. Catat hasil ini sebagai kondisi awal sebelum menjalankan [Guided Exercise 01: Orientasi RHEL](/system-administration/003-guided-exercise-01-orientasi-rhel) atau [Lab 01: Menyiapkan Lab RHEL](/system-administration/004-lab-01-menyiapkan-lab).

> [!WARNING]
> Jangan pernah menulis password, token, atau activation key ke catatan, log `script`, atau riwayat shell. Rekaman sesi dapat menyimpan apa pun yang tampil di terminal, termasuk rahasia yang Anda ketik.

Biasakan menuliskan cara kembali sebelum menyimpan perubahan: nama snapshot, isi file asli, atau perintah pembalik. Dengan begitu, percobaan berani di lab tetap aman dan hasilnya bisa dibagikan ke sistem lain.

## Checklist

- [ ] Catatan lab memuat tanggal, tujuan, perintah, output ringkas, dan hasil.
- [ ] Kondisi awal direkam dengan `hostnamectl`, `cat /etc/os-release`, dan `systemctl --failed`.
- [ ] Rencana rollback (snapshot atau backup file) ditulis sebelum mengubah konfigurasi.
- [ ] Tidak ada password, token, atau activation key di catatan atau rekaman `script`.

Pelajaran terkait: [Login dan Dasar Shell](/system-administration/010-login-dan-shell-dasar), [Guided Exercise 01: Orientasi RHEL](/system-administration/003-guided-exercise-01-orientasi-rhel), dan [Lab 01: Menyiapkan Lab RHEL](/system-administration/004-lab-01-menyiapkan-lab).
