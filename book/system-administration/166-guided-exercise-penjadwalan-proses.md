# Guided Exercise: Penjadwalan Proses

Latihan ini memperlihatkan prioritas proses baru dan perubahan prioritas proses yang berjalan. Semua proses uji dimulai di VM lab RHEL 9 dan wajib dihentikan setelah selesai.

## Tujuan dan persiapan

Anda akan memakai `nice` dan `renice`, lalu memverifikasi nilai `NI` serta `PRI` dengan `ps`. Pastikan Anda memiliki akses shell Bash dan hak `sudo` untuk pengujian izin. Periksa jumlah CPU agar memahami konteks pengamatan:

```bash
nproc
uptime
```

## Langkah 1: Jalankan dua proses uji

Jalankan proses `yes` dengan prioritas default dan nice 10, lalu simpan PID masing-masing ke direktori home:

```bash
yes > /dev/null & echo $! > ~/nice-normal.pid
nice -n 10 yes > /dev/null & echo $! > ~/nice-low.pid
sleep 2
ps -o pid,ni,pri,pcpu,comm -p "$(cat ~/nice-normal.pid),$(cat ~/nice-low.pid)"
```

Contoh output (nilai dapat berbeda):

```text
    PID  NI PRI %CPU COMMAND
   5101   0  19 99.4 yes
   5102  10  29 99.4 yes
```

Proses kedua memiliki `NI` 10 dan `PRI` lebih besar, artinya prioritas CPU-nya lebih rendah.

## Langkah 2: Ubah prioritas proses yang berjalan

Turunkan prioritas proses dengan nice 10 menggunakan `renice`:

```bash
low=$(cat ~/nice-low.pid)
renice -n 15 -p "$low"
ps -o pid,ni,pri,comm -p "$low"
```

Contoh output (nilai dapat berbeda):

```text
5102 (process ID) old priority 10, new priority 15
    PID  NI PRI COMMAND
   5102  15  34 yes
```

Tanpa `sudo`, Anda hanya dapat menaikkan nilai nice proses milik sendiri. Menurunkan nice dari 15 ke 5 membutuhkan root:

```bash
renice -n 5 -p "$low"
```

Contoh pesan yang diharapkan:

```text
renice: failed to set priority for 5102 (process ID): Permission denied
```

## Langkah 3: Hentikan beban uji

Hentikan kedua proses berdasarkan PID yang dicatat, lalu pastikan tidak ada proses uji tersisa:

```bash
kill "$(cat ~/nice-normal.pid)" "$(cat ~/nice-low.pid)"
rm -f ~/nice-normal.pid ~/nice-low.pid
sleep 1
pgrep -x yes
```

`pgrep -x yes` tidak boleh mengeluarkan PID. Jika masih ada, periksa pemiliknya dengan `ps -o pid,user,ni,comm -C yes` sebelum menghentikan proses.

## Kriteria verifikasi

- Nilai `NI` proses pertama dan kedua terbaca sebagai `0` dan `10` sebelum `renice`.
- `renice -n 15` berhasil dan `ps` menampilkan `NI 15` pada proses tersebut.
- Percobaan menurunkan nice tanpa `sudo` ditolak dengan `Permission denied`.
- Kedua proses uji sudah berhenti dan `pgrep -x yes` tidak menghasilkan apa pun.

## Pembersihan dan pemulihan

Pastikan tidak ada proses `yes` yang tersisa dan hapus file PID sementara:

```bash
pgrep -af 'yes|nice'
rm -f ~/nice-normal.pid ~/nice-low.pid
```

Jangan memakai `pkill -x yes` jika ada proses `yes` milik user lain atau layanan lain; hentikan hanya PID yang Anda catat. Latihan ini tidak mengubah konfigurasi permanen, sehingga tidak ada profil atau file sistem yang perlu dipulihkan.

Pelajaran terkait: [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), dan [Lab: Menyetel Performa Sistem](/system-administration/167-lab-menyetel-performa-sistem).
