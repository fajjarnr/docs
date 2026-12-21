# Menjadwalkan Job User Tertunda

Tidak semua tugas perlu berulang. Reboot terjadwal atau pembersihan setelah perubahan lebih cocok dijadwalkan sekali jalan. RHEL 9 menyediakan `at` untuk tugas seperti itu, dijalankan daemon `atd` atas nama user pengirim. Pelajaran ini membahas cara mengirim, memeriksa, membatalkan, dan mengamankan job `at`.

## Kapan memakai at

Gunakan `at` untuk job yang hanya berjalan satu kali pada waktu tertentu. Untuk tugas berulang seperti backup harian atau pemeriksaan setiap lima menit, gunakan cron atau systemd timer. Paket `at` biasanya sudah terpasang, tetapi daemon `atd` harus aktif:

```bash
rpm -q at || sudo dnf install -y at
sudo systemctl enable --now atd
systemctl is-active atd
```

Jika `atd` tidak aktif, job tetap masuk antrean tetapi tidak dijalankan sampai daemon menyala.

## Mengirim job

Perintah `at` membaca perintah dari stdin sampai penanda EOF. Spesifikasi waktu yang lazim adalah `now + 5 minutes`, `now + 2 hours`, jam seperti `23:30`, atau format absolut `at -t 202612250300` untuk 25 Desember 2026 pukul 03:00:

```bash
at now + 10 minutes <<'EOF'
/usr/local/bin/backup.sh >> /home/admin/at-backup.log 2>&1
EOF
```

Contoh output (nomor job dapat berbeda):

```text
warning: commands will be executed using /bin/sh
job 5 at Mon Dec 21 10:40:00 2026
```

Gunakan path absolut untuk skrip dan file log. Job dijalankan oleh `/bin/sh`, bukan shell login, sehingga alias dan fungsi `~/.bashrc` tidak tersedia. Opsi `-f <file>` membaca daftar perintah dari file, dan `-m` mengirim email setelah job selesai meskipun tidak ada output.

## Melihat dan membatalkan job

`atq` menampilkan antrean job milik user yang sedang login. Untuk melihat seluruh job, termasuk milik user lain, jalankan dengan `sudo`. Nomor job di kolom pertama dipakai untuk memeriksa dan menghapus:

```bash
atq
at -c 5 | tail -n 20
atrm 5
atq
```

`at -c` menampilkan isi lengkap job, termasuk environment dan perintah yang akan dijalankan. Periksa hasilnya sebelum waktu eksekusi jika job menyentuh file penting.

> [!CAUTION]
> `atrm` menghapus job tanpa konfirmasi. Job yang dikirim sebagai root berjalan dengan hak root penuh, jadi uji perintahnya secara manual dan periksa `at -c` sebelum jadwal tiba.

## Output dan lingkungan job

Secara default, output job dikirim melalui email ke pemilik job. Server lab yang tidak memiliki MTA tidak akan mengirim email tersebut, sehingga kegagalan bisa tidak terlihat. Arahkan stdout dan stderr ke file log di dalam perintah job seperti contoh di atas. Variabel lingkungan dan direktori kerja tidak boleh diandalkan sama dengan sesi interaktif; tulis path absolut dan eksplisit.

Zona waktu mengikuti sistem. Periksa dengan `timedatectl` sebelum menghitung waktu relatif, lalu pastikan sistem menyala pada saat job dijadwalkan.

## Kontrol akses

Dua file mengatur siapa yang boleh memakai `at`: `/etc/at.allow` dan `/etc/at.deny`. Jika `/etc/at.allow` ada, hanya user yang terdaftar di dalamnya yang diizinkan. Jika file itu tidak ada, `/etc/at.deny` berisi daftar user yang ditolak; file kosong berarti semua user diizinkan. Periksa keadaan saat ini dengan `ls -l /etc/at.allow /etc/at.deny 2>/dev/null`. Untuk membatasi pengguna `at`, buat `/etc/at.allow` berisi user yang berwenang, lalu uji ulang dengan akun biasa.

> [!TIP]
> Sebelum job penting, jalankan perintah yang sama tanpa `at`, lalu jadwalkan satu menit ke depan di VM latihan untuk memastikan output, path, dan exit code-nya sesuai harapan.

## Checklist

- [ ] Paket `at` terpasang dan `atd` aktif serta enabled.
- [ ] Job memakai path absolut dan mengarahkan output ke file log.
- [ ] Saya memeriksa antrean dengan `atq` dan isi job dengan `at -c`.
- [ ] Saya membatalkan job yang tidak diperlukan dengan `atrm` setelah memastikan nomornya.
- [ ] Saya memahami aturan `/etc/at.allow` dan `/etc/at.deny`.

Pelajaran terkait: [Guided Exercise: Job User Tertunda](/system-administration/134-guided-exercise-job-user-tertunda), [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), dan [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang).
