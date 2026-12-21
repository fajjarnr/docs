# Quick Health Check Server

Server yang bermasalah tidak selalu mati total. Sering kali gejalanya lambat, layanan gagal start, atau disk penuh. Lesson ini menyusun pemeriksaan cepat dalam beberapa perintah untuk mendapatkan gambaran kondisi CPU, memori, disk, dan layanan tanpa langsung menebak penyebab.

## Gambaran menyeluruh

Mulai dengan empat perintah yang memberi konteks dalam hitungan detik:

```bash
uptime
free -h
df -hT
systemctl --failed
```

`uptime` menunjukkan lama menyala dan load average. `free -h` menunjukkan pemakaian memori dan swap. `df -hT` menunjukkan ruang disk tiap filesystem. `systemctl --failed` menampilkan unit yang gagal. Catat keempat hasil ini sebelum mengubah apa pun.

## CPU, load, dan proses

Load average tinggi belum tentu masalah CPU; bisa disebabkan proses yang menunggu disk atau jaringan. Bandingkan dengan jumlah CPU lewat `nproc`. Jika load jauh di atas jumlah CPU dalam waktu lama, lanjutkan ke `top` untuk melihat proses yang mendominasi.

```bash
nproc
top -b -n 1 | head -20
ps aux --sort=-%cpu | head
ps aux --sort=-%mem | head
```

Pada `top`, perhatikan kolom `%CPU`, `%MEM`, dan state proses. Proses dengan state `D` tidak bisa dihentikan dengan sinyal dan biasanya menunggu I/O. Proses `Z` adalah zombie, sisa proses yang belum dibersihkan induknya.

## Memori dan I/O

`vmstat` dan `iostat` memberi gambaran tekanan sistem. Pada `vmstat 1 5`, perhatikan kolom `r` untuk antrean runnable, `si`/`so` untuk swap in/out, `wa` untuk waktu menunggu I/O, dan `id` untuk CPU idle. `iostat -xz 1 3` menunjukkan utilisasi perangkat dan waktu antrean.

```bash
vmstat 1 5
iostat -xz 1 3
```

`iostat` dibawa paket `sysstat`; pasang dengan `sudo dnf install sysstat` bila belum ada. Jika swap aktif berat dan memori penuh, cari proses dengan `%MEM` tinggi. Jangan langsung `kill -9`; coba `kill` biasa dulu dan periksa apakah layanan dikelola systemd. Untuk layanan, restart lewat `systemctl restart nama.service` agar status dan log tercatat.

## Log sistem dan kernel

`journalctl` adalah pintu utama untuk log systemd:

```bash
journalctl -p err -b
journalctl -u sshd --since "1 hour ago"
journalctl -xe
journalctl --disk-usage
```

`-p err` menampilkan pesan tingkat error dan lebih berat. `-b` membatasi ke boot saat ini. `-u` memilih unit. Jika journal tidak menyimpan log setelah reboot, periksa konfigurasi `Storage=` di `/etc/systemd/journald.conf`.

Log kernel dilihat dengan `dmesg`; pesan di sini penting untuk masalah disk, memori, dan driver:

```bash
dmesg -T | tail -50
dmesg -T | grep -iE "error|fail|ata|nvme"
```

`dmesg -T` menampilkan waktu yang bisa dibaca manusia. Di RHEL 9, akses `dmesg` bisa dibatasi `kernel.dmesg_restrict`; gunakan `sudo` bila perlu.

## Checklist

- Catat `uptime`, `free -h`, `df -hT`, dan `systemctl --failed` sebelum mengubah apa pun.
- Bandingkan load dengan `nproc`, bukan angka mentah.
- Periksa `vmstat` dan `iostat` untuk tekanan memori dan I/O.
- Baca error terbaru dari `journalctl` dan `dmesg` dengan rentang waktu yang tepat.
