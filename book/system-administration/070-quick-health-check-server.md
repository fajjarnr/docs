# Quick Health Check Server

Server yang bermasalah tidak selalu mati total. Sering kali gejalanya lambat, layanan gagal start, atau disk penuh. Pelajaran ini menyusun pemeriksaan cepat dalam beberapa perintah untuk mendapatkan gambaran kondisi CPU, memori, disk, dan layanan tanpa langsung menebak penyebab.

## Gambaran menyeluruh

Mulai dengan empat perintah yang memberi konteks dalam hitungan detik:

```bash
uptime
free -h
df -hT
systemctl --failed
```

`uptime` menunjukkan lama menyala dan load average. `free -h` menunjukkan pemakaian memori dan swap. `df -hT` menunjukkan ruang disk tiap filesystem. `systemctl --failed` menampilkan unit yang gagal. Catat keempat hasil ini sebelum mengubah apa pun.

Contoh output (nilai dapat berbeda):

```text
$ uptime
 10:15:02 up 14 days,  3:21,  1 user,  load average: 0.45, 0.52, 0.48
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           7.6Gi       3.1Gi       2.0Gi        48Mi       2.5Gi       4.2Gi
Swap:          2.0Gi          0B       2.0Gi
$ systemctl --failed
0 loaded units listed.
```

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

## RHEL Web Console (Cockpit)

Untuk pemeriksaan interaktif, RHEL 9 menyediakan RHEL Web Console, nama paketnya `cockpit`. Konsol web ini menampilkan ringkasan CPU, memori, disk, layanan systemd, log, terminal, dan pengelolaan akun dari browser. Pasang dan aktifkan socket-nya:

```bash
sudo dnf install cockpit
sudo systemctl enable --now cockpit.socket
sudo firewall-cmd --permanent --add-service=cockpit
sudo firewall-cmd --reload
```

Contoh output (nilai dapat berbeda):

```text
$ sudo systemctl status cockpit.socket --no-pager
● cockpit.socket - Cockpit Web Service Socket
   Loaded: loaded (/usr/lib/systemd/system/cockpit.socket; enabled; preset: disabled)
   Active: active (listening) since Mon 2026-12-21 10:15:00 WIB; 1min ago
   Listen: [::]:9090 (Stream)
```

Buka `https://<host>:9090` dari browser di jaringan tepercaya. Sertifikat default adalah self-signed, jadi browser akan menampilkan peringatan; jangan menambahkan pengecualian di jaringan publik. Login memakai akun PAM sistem, sama seperti login SSH atau konsol; akun dengan hak `sudo` bisa menjalankan tugas administratif. Jika `firewalld` aktif, layanan `cockpit` harus dibuka seperti di atas agar port 9090 dapat diakses.

> [!WARNING]
> Jangan membuka port 9090 Cockpit ke internet publik. Batasi akses ke jaringan manajemen tepercaya dengan `firewalld` rich rule, dan gunakan sertifikat yang sesuai untuk lingkungan organisasi.

Gunakan Cockpit sebagai pelengkap pemeriksaan command line, bukan pengganti pemahaman `journalctl` dan `systemctl`. Untuk baseline berkala dan triage insiden, lihat [Baseline Kesehatan dan Laporan Berkala](/system-administration/072-baseline-kesehatan-berkala) dan [Lab 15: Triage dan Laporan Insiden](/system-administration/074-lab-15-triage-insiden).

## Checklist

- [ ] Catat `uptime`, `free -h`, `df -hT`, dan `systemctl --failed` sebelum mengubah apa pun.
- [ ] Bandingkan load dengan `nproc`, bukan angka mentah.
- [ ] Periksa `vmstat` dan `iostat` untuk tekanan memori dan I/O.
- [ ] Baca error terbaru dari `journalctl` dan `dmesg` dengan rentang waktu yang tepat.

Pelajaran terkait: [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat) dan [Baseline Kesehatan dan Laporan Berkala](/system-administration/072-baseline-kesehatan-berkala).
