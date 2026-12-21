# Lab: Menyetel Performa Sistem

Server lab menjalankan pekerjaan latar belakang yang membuat CPU sibuk. Sebelum mengubah konfigurasi, Anda diminta mengukur kondisi awal, menguji pengaruh prioritas proses dan profil tuned, lalu memutuskan perubahan mana yang benar-benar membantu berdasarkan data.

## Tujuan

- Membuat beban kerja CPU yang dapat diulang dan mencatat baseline.
- Menunjukkan pengaruh nilai nice pada proses yang bersaing di CPU.
- Menguji satu profil tuned dan membandingkan hasilnya dengan baseline.
- Memulihkan pengaturan awal bila hasil tidak meyakinkan.

## Persiapan

Gunakan VM RHEL 9 dengan minimal dua vCPU, akses `sudo`, dan snapshot sebelum mulai. Jangan menjalankan beban sintetis di server bersama. Pastikan perintah `vmstat` dan `ps` tersedia; bila tidak ada, pasang paket `procps-ng`. Catat jumlah CPU, profil tuned awal, dan versi kernel:

```bash
nproc
tuned-adm active
uname -r
```

Jika profil awal `throughput-performance`, pilih profil pembanding lain, misalnya `latency-performance`, dan catat pilihan itu.

## Langkah 1: Siapkan beban kerja yang dapat diulang

Buat skrip beban tetap:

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

Hentikan bila CPU atau suhu VM melewati batas lab.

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

Perhatikan load average, kolom `us`/`sy`/`id`, dan antrean proses `r` pada `vmstat`. Simpan keluaran apa adanya; sebagian angka akan berbeda setiap pengulangan.

## Langkah 3: Uji prioritas nice

Buat beban yang memenuhi seluruh CPU, lalu tambahkan satu proses dengan prioritas sangat rendah:

```bash
pids=()
for i in $(seq 1 "$(nproc)"); do
  yes > /dev/null &
  pids+=("$!")
done
nice -n 19 yes > /dev/null &
low=$!
sleep 5
ps -o pid,ni,pcpu,comm -p "$low"
kill "${pids[@]}" "$low"
wait 2>/dev/null
```

Proses dengan `NI 19` seharusnya mendapat porsi CPU jauh lebih kecil daripada proses default saat semua CPU sibuk. Catat nilai `NI` dan `%CPU` sebagai bukti.

## Langkah 4: Uji satu profil tuned

Terapkan satu profil yang berbeda dari profil awal, misalnya:

```bash
sudo tuned-adm profile throughput-performance
tuned-adm active | tee after.txt
./beban.sh 20 &
sleep 3
{ uptime; vmstat 1 5; ps -eo pid,ni,pcpu,comm --sort=-pcpu | head -n 8; } | tee -a after.txt
wait
```

Bandingkan `baseline.txt` dan `after.txt` dengan beban serta durasi yang sama. Jangan menyimpulkan dari satu angka; bandingkan variasi antar pengukuran.

## Langkah 5: Putuskan dan dokumentasikan

Tulis kesimpulan singkat di `~/perf-lab/kesimpulan.txt` yang memuat profil awal, profil yang diuji, angka utama, dan keputusan. Jika hasil tidak jelas atau lebih buruk, kembalikan profil awal. Jika dipertahankan, catat alasannya dan risiko yang perlu dipantau.

## Kriteria verifikasi

- `~/perf-lab/baseline.txt` dan `after.txt` memuat profil aktif, `uptime`, serta keluaran `vmstat`.
- Percobaan nice menunjukkan proses `NI 19` dan pemakaian CPU yang lebih rendah saat CPU penuh.
- `tuned-adm active` sesuai dengan keputusan di laporan.
- Tidak ada proses `yes` atau `beban.sh` yang masih berjalan.
- Kesimpulan menyebut angka dan menyertakan rencana rollback.

## Pembersihan dan pemulihan

Kembalikan profil tuned ke nilai awal yang dicatat:

```bash
sudo tuned-adm profile <profil-awal>
tuned-adm active
pgrep -af 'yes|beban.sh|while :'
```

Hentikan hanya proses lab yang masih tersisa, lalu hapus direktori latihan setelah laporan disimpan:

```bash
rm -rf ~/perf-lab
```

Jika VM terasa tidak stabil, kembalikan dari snapshot. Jangan menghapus file atau layanan lain di luar artefak lab.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Guided Exercise: Penjadwalan Proses](/system-administration/166-guided-exercise-penjadwalan-proses).
