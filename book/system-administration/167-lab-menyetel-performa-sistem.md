# Lab: Menyetel Performa Sistem

Sebuah VM lab menjalankan pekerjaan latar berat. Tugas Anda bukan menebak parameter, melainkan mengukur kondisi awal, mencoba satu profil tuned dan satu perubahan nice, lalu memutuskan berdasarkan data apakah perubahan itu layak dipertahankan.

Di lingkungan kelas RH134, jalankan `lab start tuning-review` untuk menyiapkan sistem, `lab grade tuning-review` untuk menilai hasil, dan `lab finish tuning-review` saat selesai. Di VM mandiri, gunakan prosedur pemeriksaan manual yang dijelaskan di sini.

## Tujuan

- Memastikan layanan `tuned` berjalan dan mengenali profil yang tersedia.
- Membuat beban CPU yang dapat diulang serta mencatat baseline.
- Mengamati pengaruh nice pada proses yang bersaing memperebutkan CPU.
- Menerapkan satu profil, membandingkannya, dan memulihkan pengaturan awal bila hasilnya tidak meyakinkan.

## Persiapan dan batas aman

Gunakan VM RHEL 9 dengan minimal dua vCPU, akses `sudo`, dan snapshot sebelum mulai. Jangan menjalankan beban sintetis di server bersama. Perintah `vmstat` dan `ps` berasal dari paket `procps-ng`. Catat jumlah CPU, profil aktif, serta versi kernel:

```bash
nproc
dnf list tuned
systemctl is-active tuned
tuned-adm active
uname -r
```

> [!CAUTION]
> Latihan ini memakai perintah checksum tanpa henti pada file perangkat dan sengaja menggunakan CPU secara signifikan. Hentikan beban bila CPU atau suhu VM melewati batas lab.

Profil yang tersedia dapat dilihat dengan `sudo tuned-adm list`. Ringkasannya:

| Profil | Fokus |
| --- | --- |
| `accelerator-performance` | Performa throughput dengan STOP state berlatensi tinggi dinonaktifkan |
| `balanced` | Profil umum yang tidak dikhususkan |
| `desktop` | Penggunaan desktop |
| `hpc-compute` | Beban komputasi HPC |
| `intel-sst` | Konfigurasi Intel Speed Select Base Frequency |
| `latency-performance` | Performa deterministik dengan konsumsi daya lebih tinggi |
| `network-latency` | Performa deterministik dengan fokus latensi jaringan rendah |
| `network-throughput` | Throughput jaringan streaming, umumnya hanya perlu pada CPU lama atau jaringan 40G ke atas |
| `optimize-serial-console` | Penggunaan serial console |
| `powersave` | Konsumsi daya rendah |
| `throughput-performance` | Penyetelan luas untuk berbagai beban server umum |
| `virtual-guest` | Berjalan sebagai guest virtual |
| `virtual-host` | Menjalankan guest KVM |

Catat profil awal. Bila profil awal `throughput-performance`, pilih profil pembanding lain seperti `latency-performance`.

## Langkah 1: Siapkan beban yang dapat diulang

Buat skrip beban tetap di direktori latihan:

```bash
mkdir -p ~/perf-lab
cat > ~/perf-lab/beban.sh <<'EOF'
#!/bin/bash
durasi=${1:-20}
for i in $(seq 1 "$(nproc)"); do
  timeout "$durasi" sh -c 'while :; do :; done' &
done
wait
EOF
chmod +x ~/perf-lab/beban.sh
```

Skrip ini menjalankan satu loop per core selama durasi yang diberikan, lalu menunggu semua loop selesai.

## Langkah 2: Catat baseline

Jalankan beban selama 20 detik dan ambil metrik saat beban berlangsung:

```bash
cd ~/perf-lab
tuned-adm active | tee baseline.txt
./beban.sh 20 &
sleep 3
{ uptime; vmstat 1 5; ps -eo pid,ni,pcpu,comm --sort=-pcpu | head -n 8; } | tee -a baseline.txt
wait
```

Perhatikan load average, kolom `us`, `sy`, dan `id`, serta panjang antrean `r` pada `vmstat`. Simpan keluaran apa adanya karena sebagian angka berubah tiap pengulangan.

## Langkah 3: Uji prioritas nice

Penuhkan seluruh CPU dengan checksum, lalu tambahkan satu proses dengan nice `19`:

```bash
pids=()
for i in $(seq 1 "$(nproc)"); do
  sha1sum /dev/zero &
  pids+=("$!")
done
nice -n 19 sha1sum /dev/zero &
low=$!
sleep 5
ps -o pid,ni,pcpu,comm -p "$low"
kill "${pids[@]}" "$low"
wait 2>/dev/null
```

Proses ber-nice `19` seharusnya memperoleh porsi CPU jauh lebih kecil daripada proses default saat semua core sibuk. Catat `NI` dan `%CPU` sebagai bukti.

## Langkah 4: Terapkan satu profil dan ukur ulang

Ganti profil aktif, lalu jalankan beban dengan durasi yang sama:

```bash
sudo tuned-adm profile balanced
tuned-adm active | tee after.txt
sudo tuned-adm profile_info
./beban.sh 20 &
sleep 3
{ uptime; vmstat 1 5; ps -eo pid,ni,pcpu,comm --sort=-pcpu | head -n 8; } | tee -a after.txt
wait
```

`profile_info` menampilkan nama dan ringkasan profil yang sedang aktif. Bandingkan `baseline.txt` dan `after.txt` pada beban serta durasi yang setara. Jangan menyimpulkan dari satu angka; lihat variasi antarpengukuran.

## Langkah 5: Ubah dua proses yang paling boros

Sebagai tambahan, cari dua konsumen CPU teratas dan turunkan prioritas keduanya ke nice `10`:

```bash
ps aux --sort=pcpu | tail -n 5
ps -o pid,pcpu,nice,comm $(pgrep sha1sum;pgrep md5sum)
sudo renice -n 10 1079 1095
ps -o pid,pcpu,nice,comm $(pgrep sha1sum;pgrep md5sum)
```

```text
1079 (process ID) old priority 2, new priority 10
1095 (process ID) old priority -2, new priority 10
  PID %CPU  NI COMMAND
 1079 98.9  10 sha1sum
 1095 99.2  10 md5sum
```

Ganti PID dengan nilai yang terlihat di mesin Anda. Nilai `%CPU` tetap tinggi karena pekerjaannya memang berat; yang berubah adalah prioritas yang diberikan kernel terhadap proses lain.

## Langkah 6: Putuskan dan dokumentasikan

Tulis kesimpulan singkat di `~/perf-lab/kesimpulan.txt` yang memuat profil awal, profil yang diuji, angka utama, dan keputusan. Bila hasil tidak jelas atau lebih buruk, kembalikan profil awal. Bila dipertahankan, catat alasan serta risiko yang perlu dipantau.

## Kriteria verifikasi

- `baseline.txt` dan `after.txt` memuat profil aktif, `uptime`, dan keluaran `vmstat`.
- Pengujian nice menunjukkan proses `NI 19` dengan pemakaian CPU lebih rendah saat CPU penuh.
- `tuned-adm active` sesuai dengan keputusan di laporan.
- Kedua proses boros memiliki `NI 10` setelah `renice`.
- Tidak ada proses `sha1sum`, `md5sum`, atau `beban.sh` yang masih berjalan.
- Kesimpulan menyebut angka dan memuat rencana rollback.

## Pembersihan dan pemulihan

Kembalikan profil tuned ke nilai awal yang dicatat:

```bash
sudo tuned-adm profile <profil-awal>
tuned-adm active
pgrep -af 'sha1sum|md5sum|beban.sh|while :' || true
```

Hentikan hanya proses lab yang masih tersisa, lalu simpan laporan sebelum menghapus direktori latihan:

```bash
rm -rf ~/perf-lab
```

Jika VM terasa tidak stabil, kembalikan dari snapshot. Jangan menghapus file atau layanan di luar artefak lab.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Guided Exercise: Penjadwalan Proses](/system-administration/166-guided-exercise-penjadwalan-proses).
