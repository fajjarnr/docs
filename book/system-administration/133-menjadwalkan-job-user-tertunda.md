# Menjadwalkan Job User Tertunda

Ada kalanya sebuah perintah perlu dijalankan sekali di masa depan. Seorang administrator yang sedang mengubah aturan firewall bisa menyiapkan job pengaman yang mengembalikan konfigurasi lama sepuluh menit kemudian, lalu membatalkannya bila perubahan baru ternyata berhasil. Perintah yang dijalankan di kemudian hari disebut *job* atau *tugas*; kata *tertunda* menunjukkan bahwa eksekusinya terjadi nanti, bukan sekarang. Di RHEL 9, `at` adalah alat untuk keperluan ini.

## Kapan memakai at

Pakai `at` untuk tugas sekali jalan. Pemeliharaan panjang yang dijalankan tengah malam dan job pengaman seperti contoh di atas termasuk kategori ini. Untuk pekerjaan berulang seperti backup harian atau pemeriksaan tiap lima menit, gunakan cron atau systemd timer.

Paket `at` terpasang dan aktif secara bawaan di RHEL. Paket ini menyediakan daemon `atd` serta perintah `at` dan `atq` untuk berinteraksi dengan daemon itu. `atd` menyediakan 26 antrean bernama `a` sampai `z`; antrean yang lebih lamban abjadnya mendapat prioritas lebih rendah, yaitu nilai *nice* yang lebih besar.

```bash
rpm -q at || sudo dnf install -y at
sudo systemctl enable --now atd
systemctl is-active atd
```

Bila `atd` tidak aktif, job tetap masuk antrean tetapi tidak dijalankan sampai daemon menyala.

## Menjadwalkan job

Perintah `at TIMESPEC` membuka pengetikan perintah dari stdin. Saat mengetik langsung, akhiri input dengan menekan Ctrl+D pada baris kosong. Untuk perintah yang lebih panjang, alihkan isi skrip ke `at` agar tidak perlu mengetik ulang:

```bash
at now + 10 minutes <<'EOF'
/usr/local/bin/backup.sh >> /home/admin/at-backup.log 2>&1
EOF
```

```bash
at now +5min < myscript
```

Contoh output (nomor job dapat berbeda):

```text
warning: commands will be executed using /bin/sh
job 5 at Mon Dec 21 10:40:00 2026
```

Argumen `TIMESPEC` menerima penulisan waktu alami, seperti `02:00pm`, `15:59`, `midnight`, atau `teatime`, dengan tanggal atau jumlah hari opsional di belakangnya. Huruf kecil, huruf besar, atau awalan huruf besar semua diterima. Urutannya waktu dulu, lalu tanggal. Bila hanya tanggal yang diberikan, waktunya mengikuti waktu sekarang; bila hanya waktu yang diberikan, job dijalankan saat waktu itu tercapai berikutnya, entah hari ini atau esok.

```text
now +5min
teatime tomorrow      (teatime berarti pukul 16:00)
noon +4 days
5pm august 3 2021
```

Bentuk absolut `at -t 202612250300` juga bisa dipakai untuk 25 Desember 2026 pukul 03:00. Opsi `-f <berkas>` membaca perintah dari berkas, sementara `-m` mengirim email setelah job selesai walaupun tidak ada output. Rincian penulisan waktu ada di `/usr/share/doc/at/timespec`.

Gunakan path absolut untuk skrip dan berkas log. Job dijalankan oleh `/bin/sh`, bukan shell login, sehingga alias dan fungsi dari `~/.bashrc` tidak tersedia.

## Melihat dan memeriksa antrean

`atq`, atau bentuk lain `at -l`, menampilkan job yang tertunda:

```console
[user@host ~]$ atq
28  Mon May 16 05:13:00 2022 a user
29  Tue May 17 16:00:00 2022 h user
30  Wed May 18 12:00:00 2022 a user
```

Tiap baris memuat nomor job yang unik, waktu eksekusi, huruf antrean, dan pemilik job yang sekaligus menjadi akun pengguna saat job berjalan. User biasa hanya dapat melihat dan mengelola job miliknya sendiri; `root` dapat melihat dan mengelola semua job.

Nomor di kolom pertama dipakai untuk memeriksa dan menghapus. Perintah `at -c NOMOR` menampilkan environment job, yang disalin dari environment pengguna saat job dibuat, beserta perintah yang akan dijalankan:

```bash
at -c 5 | tail -n 20
```

Periksa isi ini sebelum waktu eksekusi bila job menyentuh berkas penting.

## Membatalkan job

`atrm NOMOR` menghapus job dari jadwal. Bertindaklah saat job memang tidak diperlukan lagi, misalnya setelah konfigurasi firewall baru terbukti bekerja sehingga job pengaman tidak perlu dijalankan.

```bash
atrm 5
atq
```

> [!CAUTION]
> `atrm` menghapus job tanpa konfirmasi. Job yang dikirim sebagai root berjalan dengan hak root penuh, jadi uji perintahnya secara manual dan periksa `at -c` sebelum jadwal tiba.

## Output dan lingkungan job

Secara bawaan, output job dikirim lewat email kepada pemiliknya. Server lab tanpa MTA tidak akan mengirim email itu, sehingga kegagalan bisa tidak terlihat. Arahkan stdout dan stderr ke berkas log di dalam perintah job seperti contoh di atas. Variabel lingkungan dan direktori kerja juga tidak boleh diandalkan sama dengan sesi interaktif; tulis path absolut dan eksplisit.

Zona waktu mengikuti sistem. Periksa dengan `timedatectl` sebelum menghitung waktu relatif, lalu pastikan sistem menyala ketika job dijadwalkan. Rincian perintah dan daemon ada di halaman manual `at(1)` dan `atd(8)`.

## Kontrol akses

Dua berkas mengatur siapa yang boleh memakai `at`: `/etc/at.allow` dan `/etc/at.deny`. Bila `/etc/at.allow` ada, hanya pengguna yang terdaftar di dalamnya yang diizinkan. Bila berkas itu tidak ada, `/etc/at.deny` berisi daftar pengguna yang ditolak; berkas kosong berarti semua pengguna diizinkan. Periksa keadaan saat ini dengan:

```bash
ls -l /etc/at.allow /etc/at.deny 2>/dev/null
```

Untuk membatasi pemakaian `at`, buat `/etc/at.allow` berisi pengguna yang berwenang, lalu uji ulang dengan akun biasa.

> [!TIP]
> Sebelum menjadwalkan job penting, jalankan perintah yang sama tanpa `at`, lalu jadwalkan satu menit ke depan di VM latihan untuk memastikan output, path, dan exit code sesuai harapan.

## Checklist

- [ ] Paket `at` terpasang dan `atd` aktif serta enabled.
- [ ] Saya dapat menjelaskan ke-26 antrean `a` sampai `z` dan pengaruhnya pada prioritas.
- [ ] Waktu dijadwalkan dengan `TIMESPEC` atau `-t`, dan input diakhiri Ctrl+D atau diambil dari berkas.
- [ ] Job memakai path absolut dan mengarahkan output ke berkas log.
- [ ] Saya memeriksa antrean dengan `atq` atau `at -l` dan isi job dengan `at -c`.
- [ ] Saya membatalkan job yang tidak diperlukan dengan `atrm` setelah memastikan nomornya.
- [ ] Saya memahami aturan `/etc/at.allow` dan `/etc/at.deny`.

Pelajaran terkait: [Guided Exercise: Job User Tertunda](/system-administration/134-guided-exercise-job-user-tertunda), [Menjadwalkan Job User Berulang](/system-administration/135-menjadwalkan-job-user-berulang), dan [Menjadwalkan Job Sistem Berulang](/system-administration/137-menjadwalkan-job-sistem-berulang).
