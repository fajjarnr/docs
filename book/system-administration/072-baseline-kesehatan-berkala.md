# Baseline Kesehatan dan Laporan Berkala

Quick health check berguna saat masalah sudah terasa. Baseline berguna sebelum masalah muncul: Anda tahu kondisi normal server, sehingga penyimpangan lebih cepat terlihat. Pelajaran ini membahas data yang perlu dicatat, irama pemeriksaan, format laporan sederhana, dan kapan harus eskalasi.

## Yang dicatat dalam baseline

Baseline bukan sekadar angka. Catat juga konteks: nama host, versi RHEL, kernel, waktu, dan beban yang wajar pada jam tersebut. Data minimum:

```bash
hostnamectl
uptime
free -h
df -hT
df -i
systemctl --failed
journalctl -p err -b --no-pager | tail -30
ss -tulpn
```

- `uptime` dan jumlah CPU (`nproc`) memberi gambaran load normal.
- `free -h` mencatat RAM terpakai dan swap.
- `df -hT` dan `df -i` memantau ruang dan inode.
- `systemctl --failed` mendaftar unit gagal.
- `journalctl -p err -b` menangkap error sejak boot.
- `ss -tulpn` mendaftar port yang mendengarkan.

Contoh output (nilai dapat berbeda):

```text
$ df -hT | head -3
Filesystem      Type      Size  Used Avail Use% Mounted on
/dev/mapper/rhel-root xfs  40G   18G   22G  45% /
/dev/sda1       xfs      1014M 210M  805M  21% /boot
$ systemctl --failed --no-pager
0 loaded units listed.
```

Catat juga daftar pembaruan tertunda atau jadwal patch jika relevan. Simpan keluaran mentah di direktori arsip, misalnya `/var/log/baseline/`, dengan nama bertanggal. Teks mentah lebih penting daripada ringkasan yang sudah diolah. Untuk pemeriksaan cepat sebelum baseline, lihat [Quick Health Check Server](/system-administration/070-quick-health-check-server); untuk tindak lanjut temuan, lihat [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat).

> [!TIP]
> Ambil baseline pada jam yang konsisten dan sebelum perubahan besar. Bandingkan hasil hari ini dengan baseline jam yang sama, bukan dengan pemeriksaan malam yang beban kerjanya berbeda.

## Irama pemeriksaan

Frekuensi bergantung peran server. Server produksi yang kritis bisa diperiksa tiap jam atau otomatis lewat monitoring. Server lab cukup harian atau mingguan. Yang penting konsisten: baseline pagi hari sebelum beban puncak tidak bisa dibandingkan dengan pemeriksaan malam yang sibuk.

Bandingkan hari ini dengan baseline sejenis pada jam yang sama. Kenaikan disk 2 GB setelah rilis aplikasi wajar. Kenaikan 2 GB tiap hari tanpa perubahan kode perlu ditelusuri. Load 4 pada mesin 8 CPU mungkin normal saat jam kerja, tetapi load 4 di malam hari bisa berarti proses macet atau I/O menunggu.

## Format laporan ringkas

Laporan tidak perlu panjang. Satu file teks per pemeriksaan sudah cukup. Contoh:

```text
Tanggal : 2026-12-21 08:00 WIB
Host    : app01.lab
Kernel  : 5.14.0-xxx.el9.x86_64
Uptime  : 14 hari
Load    : 0.45 0.52 0.48 (8 CPU)
Memory  : 3.1G/7.6G, swap 0B/2G
Disk    : / 18G/40G (45%), /var 6G/20G (30%)
Inode   : / 4%, /var 9%
Failed  : 0 unit
Errors  : 2 baris, keduanya audit atau noise berulang
Ports   : 22, 443, 8443
Catatan : tidak ada anomali, bandingkan besok
```

Gunakan istilah yang konsisten dan sertakan satuan. Jika ada perubahan konfigurasi atau deploy, tulis di catatan agar lonjakan berikutnya tidak disalahartikan.

## Kapan eskalasi

Eskalasi bukan menunggu semuanya rusak. Sinyal yang layak segera ditindaklanjuti:

- Unit gagal yang sebelumnya tidak ada, terutama layanan inti.
- Disk atau inode di atas ambang organisasi, misalnya 85 persen, atau kenaikan cepat.
- Swap terus-menerus terpakai dan `si`/`so` di `vmstat` tidak nol.
- Load melebihi jumlah CPU dalam waktu lama tanpa proses batch yang diketahui.
- Error berulang di journal atau pesan kernel tentang disk, memori, atau jaringan.
- Port penting tiba-tiba tidak mendengarkan.

Saat eskalasi, sertakan baseline terakhir, hasil pemeriksaan terbaru, waktu mulai, dan dampak ke pengguna. Jangan hanya mengirim "server lambat". Jika Anda belum bisa menyimpulkan penyebab, tulis bukti yang ada dan pertanyaan spesifik yang ingin dijawab. Laporan yang rapi mempersingkat waktu triage tim berikutnya.

## Checklist

- [ ] Baseline memuat konteks, angka, dan waktu pemeriksaan.
- [ ] Pemeriksaan dilakukan dengan irama yang konsisten.
- [ ] Laporan memakai format tetap dan mudah dibandingkan.
- [ ] Eskalasi disertai bukti, dampak, dan pertanyaan yang jelas.

Pelajaran terkait: [Quick Health Check Server](/system-administration/070-quick-health-check-server), [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat), dan [Guided Exercise 15: Health Check Server](/system-administration/073-guided-exercise-15-health-check).
