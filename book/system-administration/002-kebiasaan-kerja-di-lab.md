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

Simpan nama snapshot, nama host, dan nama repositori di catatan. Jangan pernah menulis kata sandi, token, atau activation key ke catatan maupun log terminal. Jika perintah gagal, catat pesan kesalahannya apa adanya sebelum mencoba perbaikan.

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

Biasakan menuliskan cara kembali sebelum menyimpan perubahan: nama snapshot, isi file asli, atau perintah pembalik. Dengan begitu, percobaan berani di lab tetap aman dan hasilnya bisa dibagikan ke sistem lain.
