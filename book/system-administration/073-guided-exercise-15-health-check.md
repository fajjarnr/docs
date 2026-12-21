# Guided Exercise 15: Health Check Server

Latihan ini menjalankan pemeriksaan kesehatan lengkap pada satu VM RHEL 9, lalu menuliskannya sebagai catatan baseline. Fokusnya bukan memperbaiki apa pun, melainkan mengumpulkan bukti dengan urutan yang konsisten dan mencatat hasilnya.

## Tujuan dan persiapan

Anda akan terbiasa menjalankan pemeriksaan CPU, memori, disk, layanan, log, dan port, lalu menyimpannya dalam catatan yang bisa dibandingkan nanti. Siapkan VM RHEL 9 dengan akses `sudo` dan terminal.

Siapkan direktori catatan dan lihat identitas host:

```bash
sudo mkdir -p /var/log/baseline
hostnamectl
date -Is
```

Catat nama host dan waktu. Semua hasil berikutnya disimpan dalam satu berkas.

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

- Berkas catatan ada di `/var/log/baseline/` dan bisa dibaca.
- Catatan memuat waktu, host, load, memori, disk, inode, unit gagal, error journal, dan port.
- Setiap angka berasal dari perintah yang benar-benar dijalankan, bukan perkiraan.
- Node tidak diubah selama latihan: tidak ada restart layanan, perubahan konfigurasi, atau instalasi paket.

## Jika tersendat

Jika `journalctl` kosong atau tidak menampilkan error, tulis "tidak ada error pada boot ini". Jika `ss` menampilkan proses tanpa nama, jalankan dengan `sudo`. Jika ada unit gagal di VM latihan, jangan diperbaiki dulu; catat sebagai temuan agar latihan ini tetap tentang pengumpulan bukti.
