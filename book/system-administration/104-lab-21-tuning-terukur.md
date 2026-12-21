# Lab 21: Tuning dengan Baseline Terukur

Lab ini menuntut Anda melakukan satu siklus tuning yang terdokumentasi: menghasilkan beban terkendali, mencatat baseline, menerapkan satu perubahan, mengukur ulang, lalu memutuskan apakah perubahan dipertahankan atau dikembalikan. Semua dilakukan di VM lab dengan snapshot, bukan di server produksi.

## Prasyarat dan keselamatan

Gunakan RHEL 9 VM lab dengan akses sudo, minimal 2 vCPU dan ruang disk cukup. Ambil snapshot sebelum mulai. Jangan menjalankan beban sintetis di server bersama atau produksi. Beban CPU dan I/O yang dibuat di sini boleh membebani VM, tetapi harus bisa dihentikan dengan cepat. Siapkan akses konsol jika perubahan profil tuned memengaruhi akses; jangan mengubah firewall atau SSH pada lab ini.

## Skenario

Anda diminta menilai apakah menurunkan prioritas job latar belakang atau mengganti profil tuned memberi perbaikan terukur untuk beban kerja yang menekankan CPU. Anda akan menguji salah satu, bukan keduanya sekaligus.

## Tugas 1: siapkan beban dan alat ukur

Pastikan alat dasar tersedia dan buat skrip beban CPU yang dapat diulang:

```bash
rpm -q sysstat || sudo dnf install sysstat
cat > ~/beban-cpu.sh <<'EOF'
#!/bin/bash
# menjalankan satu proses sibuk per CPU selama durasi tertentu (detik)
durasi=${1:-20}
for i in $(seq 1 "$(nproc)"); do
  timeout "$durasi" sh -c 'while :; do :; done' &
done
wait
EOF
chmod +x ~/beban-cpu.sh
```

Pastikan durasi beban memakai angka yang sama setiap pengukuran. Catat `nproc`, `tuned-adm active`, dan versi kernel.

## Tugas 2: catat baseline

Jalankan beban, dan pada saat beban berlangsung ambil metrik di terminal lain:

```bash
~/beban-cpu.sh 30 &
sleep 5
uptime
mpstat 1 3 2>/dev/null || vmstat 1 3
pidstat 1 3 2>/dev/null | head -n 20
wait
```

Simpan keluaran ke `~/baseline-lab21.txt`, termasuk `tuned-adm active`, nilai load average, `%usr`, `%sys`, `%idle`, dan antrean `r` dari `vmstat`. Ulangi baseline minimal dua kali dan catat rentang angkanya agar variasi normal terlihat. Cara membaca metrik ini ada di [Mengukur Performa Sebelum dan Sesudah](/system-administration/102-mengukur-performa).

> [!WARNING]
> Jalankan beban sintetis hanya di VM lab dan hentikan sebelum sesi selesai. Jangan meniru latihan ini di server bersama atau produksi.

## Tugas 3: terapkan satu perubahan

Pilih salah satu perubahan berikut dan catat alasannya:

- Menurunkan prioritas satu proses uji dengan `nice -n 10` atau `renice -n 10`, lalu bandingkan perilaku proses terhadap proses lain.
- Mengubah profil tuned ke profil yang relevan, misalnya `tuned-adm profile throughput-performance`, dan catat profil sebelumnya.
- Mengubah satu parameter sysctl yang Anda pahami, disertai alasan dari metrik baseline.

Jangan menggabungkan beberapa perubahan. Jika memilih tuned, simpan profil awal untuk rollback:

```bash
tuned-adm active
sudo tuned-adm profile throughput-performance
tuned-adm active
```

Contoh output (nilai dapat berbeda):

```text
$ tuned-adm active
Current active profile: balanced
$ tuned-adm active
Current active profile: throughput-performance
```

## Tugas 4: ukur ulang dan bandingkan

Ulangi beban dan pengukuran dengan durasi serta jumlah pengulangan yang sama. Simpan ke `~/sesudah-lab21.txt`. Bandingkan kedua file dan tulis kesimpulan singkat: apakah perbedaan melebihi variasi baseline, apakah ada tradeoff seperti suhu atau latensi, dan apakah perubahan dipertahankan atau dikembalikan.

## Kriteria verifikasi

- Ada baseline minimal dua pengukuran dan hasil sesudah dengan kondisi beban yang sama.
- Hanya satu variabel yang diubah dan alasannya tercatat.
- Kesimpulan menyebut angka, bukan kesan.
- Jika hasil tidak lebih baik atau meragukan, perubahan dikembalikan dan dicatat sebagai hasil.

## Rollback dan pembersihan

Kembalikan profil tuned ke nilai awal yang Anda catat, misalnya `sudo tuned-adm profile balanced`, lalu pastikan `tuned-adm active` sesuai. Pastikan tidak ada proses beban tersisa (`pgrep -af 'while :'`), hapus skrip dan file hasil lab di direktori home setelah laporan disimpan, dan jika ragu kembalikan VM dari snapshot. Jangan menghapus arsip atau konfigurasi sistem di luar artefak lab.

Pelajaran terkait: [Tuned dan Tuning Sistem](/system-administration/101-tuned-dan-tuning-sistem), [Mengukur Performa Sebelum dan Sesudah](/system-administration/102-mengukur-performa), dan [Guided Exercise 21: Membaca Metrik Performa](/system-administration/103-guided-exercise-21-performa).
