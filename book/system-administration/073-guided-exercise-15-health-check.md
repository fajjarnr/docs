# Guided Exercise 15: Health Check Server

Latihan ini menjalankan pemeriksaan kesehatan lengkap pada satu VM RHEL 9, lalu menuliskannya sebagai catatan baseline. Fokusnya bukan memperbaiki apa pun, melainkan mengumpulkan bukti dengan urutan yang konsisten dan mencatat hasilnya.

## Tujuan dan persiapan

Anda akan terbiasa menjalankan pemeriksaan CPU, memori, disk, layanan, log, dan port, lalu menyimpannya dalam catatan yang bisa dibandingkan nanti. Materi rujukannya ada di [Quick Health Check Server](/system-administration/070-quick-health-check-server) dan [Baseline Kesehatan dan Laporan Berkala](/system-administration/072-baseline-kesehatan-berkala). Siapkan VM RHEL 9 dengan akses `sudo` dan terminal.

Siapkan direktori catatan dan lihat identitas host:

```bash
sudo mkdir -p /var/log/baseline
hostnamectl
date -Is
```

Catat nama host dan waktu. Semua hasil berikutnya disimpan dalam satu file.

## Langkah

1. Periksa beban dan memori.

```bash
uptime
nproc
free -h
```

Catat load average, jumlah CPU, RAM terpakai, dan swap. Bandingkan load dengan `nproc`, bukan dengan angka mutlak.

2. Periksa ruang disk dan direktori terbesar.

```bash
df -hT
df -i
sudo du -xhd1 /var 2>/dev/null | sort -h | tail
```

Catat filesystem yang pemakaiannya paling tinggi dan apakah inode juga tinggi. `du` memerlukan `sudo` untuk membaca semua direktori.

3. Periksa unit yang gagal.

```bash
systemctl --failed --no-pager
```

Jika tidak ada unit gagal, keluaran menyebut `0 loaded units listed`. Jika ada, catat nama unit dan statusnya; jangan langsung restart.

Contoh output (nilai dapat berbeda):

```text
$ systemctl --failed --no-pager
0 loaded units listed.
$ sudo ss -tulpn | grep LISTEN
tcp   LISTEN 0  128  0.0.0.0:22    0.0.0.0:*  users:(("sshd",pid=903,fd=3))
tcp   LISTEN 0  128  [::]:22       [::]:*     users:(("sshd",pid=903,fd=4))
```

> [!TIP]
> Simpan keluaran mentah dengan nama bertanggal, bukan hanya ringkasan yang ditulis ulang. Jika angka berubah drastis nanti, Anda bisa membandingkan baris mentah tanpa menjalankan ulang perintah.

4. Periksa error di journal.

```bash
sudo journalctl -p err -b --no-pager | tail -30
```

Catat jumlah baris error dan pesan yang berulang. Beberapa pesan bisa berasal dari boot awal dan tidak berbahaya, tetapi tetap catat agar tidak mengejutkan kemudian.

5. Periksa port yang mendengarkan.

```bash
sudo ss -tulpn
sudo ss -tulpn | grep LISTEN
```

Catat port dan proses penting, terutama layanan yang seharusnya aktif. Jangan menjalankan `ss` tanpa `sudo` jika ingin melihat nama proses.

6. Tulis catatan baseline.

```bash
sudo tee /var/log/baseline/$(hostname)-$(date +%F).txt > /dev/null <<'EOF'
Tanggal:
Host:
Kernel:
Load / CPU:
Memory:
Disk:
Inode:
Failed units:
Error journal:
Ports:
Catatan:
EOF
```

Isi bagian kosong dengan hasil langkah 1 sampai 5. Simpan juga keluaran mentah bila perlu:

```bash
sudo sh -c 'uptime; free -h; df -hT; df -i; systemctl --failed --no-pager' \
  > /var/log/baseline/raw-$(date +%F-%H%M).txt
```

## Checkpoint dan verifikasi

- File catatan ada di `/var/log/baseline/` dan bisa dibaca.
- Catatan memuat waktu, host, load, memori, disk, inode, unit gagal, error journal, dan port.
- Setiap angka berasal dari perintah yang benar-benar dijalankan, bukan perkiraan.
- Node tidak diubah selama latihan: tidak ada restart layanan, perubahan konfigurasi, atau instalasi paket.

## Jika tersendat

Jika `journalctl` kosong atau tidak menampilkan error, tulis "tidak ada error pada boot ini". Jika `ss` menampilkan proses tanpa nama, jalankan dengan `sudo`. Jika ada unit gagal di VM latihan, jangan diperbaiki dulu; catat sebagai temuan agar latihan ini tetap tentang pengumpulan bukti.

## Pembersihan dan pemulihan

Latihan ini tidak mengubah konfigurasi layanan. Jika catatan baseline tidak diperlukan lagi, hapus direktori bukti:

```bash
sudo rm -r /var/log/baseline
```

Jangan menghapus catatan yang akan dipakai sebagai pembanding berikutnya. Hapus juga file sementara di home bila ada. Tidak ada layanan atau perubahan jaringan yang perlu di-rollback.

Pelajaran terkait: [Quick Health Check Server](/system-administration/070-quick-health-check-server), [Baseline Kesehatan dan Laporan Berkala](/system-administration/072-baseline-kesehatan-berkala), dan [Lab 15: Triage dan Laporan Insiden](/system-administration/074-lab-15-triage-insiden).
