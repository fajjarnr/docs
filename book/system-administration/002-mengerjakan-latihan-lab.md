# Mengerjakan Latihan Lab

Di lab, kecepatan bukan tujuan utama. Yang lebih penting adalah dapat mengulang konfigurasi yang berhasil dan tahu cara kembali saat perubahan gagal. Pelajaran ini membahas kebiasaan kerja yang membuat setiap latihan aman diulang dan hasilnya dapat dipertanggungjawabkan.

## Catatan yang dapat diulang

Buat direktori kerja dan satu catatan untuk setiap sesi. Catatan yang baik menjawab lima hal: tujuan, kondisi awal, perintah yang dijalankan, hasil yang terlihat, dan langkah untuk membatalkan perubahan. Gunakan teks biasa agar mudah dicari dengan `grep`.

```bash
mkdir -p ~/lab
```

Contoh kerangka catatan:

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

Snapshot bukan backup data. File di dalam guest tetap dapat hilang jika disk virtual dihapus. Untuk perubahan kecil pada file konfigurasi, salin file aslinya dengan akhiran `.bak` dan catat path lengkapnya:

```bash
sudo cp -a /etc/ssh/sshd_config /etc/ssh/sshd_config.bak
```

Jangan mematikan layanan jaringan atau mengubah aturan firewall dari sesi SSH tanpa akses konsol. Jika perubahan menyangkut SSH, uji konfigurasi dengan `sudo sshd -t` sebelum restart dan siapkan jalur pemulihan lewat konsol hypervisor.

## Merekam baseline sebelum perubahan

Ambil gambaran singkat kondisi sistem sebelum mulai. Data ini menjadi pembanding setelah perubahan.

```bash
hostnamectl status
cat /etc/os-release
sudo dnf repolist
systemctl --failed
sudo systemctl is-active sshd
```

Contoh output (nilai dapat berbeda):

```text
Static hostname: lab01.lab.example.com
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
Kernel: Linux 5.14.0-503.el9.x86_64
Architecture: x86-64
 0 loaded units listed.
active
```

Setelah perubahan, jalankan pemeriksaan yang sama lalu bandingkan hasilnya. Untuk layanan, gunakan `systemctl status <layanan>` dan baca log dengan `journalctl -u <layanan>` bila perlu. Simpan ringkasan perbedaan di catatan, bukan seluruh output yang panjang.

## Merekam sesi terminal

Untuk percobaan yang sulit diulang, `script` menyimpan teks yang tampil di terminal ke sebuah file:

```bash
script -a ~/lab/sesi-$(date +%F_%H%M).log
```

Ketik `exit` untuk menghentikan perekaman dan kembali ke shell sebelumnya. Hindari merekam perintah yang meminta rahasia, dan ketahui bahwa aplikasi layar penuh seperti editor dapat menghasilkan log yang sulit dibaca.

Riwayat shell juga berguna, tetapi tidak boleh diandalkan sebagai catatan utama:

```bash
history | tail -20
```

Riwayat hanya menyimpan perintah, bukan output, dan dapat terpotong atau hilang. Periksa perintah dari riwayat sebelum menjalankannya ulang, terutama perintah yang menghapus file.

> [!WARNING]
> Jangan pernah menulis password, token, atau activation key ke catatan, log `script`, atau riwayat shell. Rekaman sesi dapat menyimpan apa pun yang tampil di terminal, termasuk rahasia yang Anda ketik.

Biasakan menuliskan cara kembali sebelum menyimpan perubahan: nama snapshot, isi file asli, atau perintah pembalik. Dengan begitu percobaan berani di lab tetap aman dan hasilnya dapat dibagikan ke sistem lain.

## Checklist

- [ ] Catatan lab memuat tanggal, tujuan, perintah, output ringkas, dan hasil.
- [ ] Kondisi awal direkam dengan `hostnamectl`, `cat /etc/os-release`, `dnf repolist`, dan `systemctl --failed`.
- [ ] Rencana rollback (snapshot atau salinan `.bak`) ditulis sebelum mengubah konfigurasi.
- [ ] File konfigurasi yang akan diubah sudah disalin dengan `.bak`.
- [ ] Tidak ada password, token, atau activation key di catatan atau rekaman `script`.

Pelajaran terkait: [Orientasi Lingkungan Kelas](/system-administration/001-orientasi-lingkungan-kelas), [Mengakses Command Line](/system-administration/006-mengakses-command-line), dan [Lab: Mengakses Command Line](/system-administration/012-lab-mengakses-command-line).
