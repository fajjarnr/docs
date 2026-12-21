# Lab 20: Backup dan Restore Teruji

Lab ini mensimulasikan siklus backup lengkap untuk layanan sederhana: menyalin data dan konfigurasi, membuat checksum, menghapus data asli secara sengaja, memulihkannya dari arsip, lalu memastikan layanan atau data kembali utuh. Tujuannya membuktikan backup bisa dipakai, bukan sekadar ada.

## Prasyarat

Gunakan RHEL 9 lab VM dengan snapshot sebelum mulai. Jangan lakukan simulasi penghapusan pada direktori sistem atau data nyata. Semua artefak berada di bawah `/srv/lab20-app`, `/var/backups/lab20`, dan `/srv/lab20-restore`. Pastikan ruang `/var` cukup dengan `df -h /var`.

## Skenario

Sebuah aplikasi sampel memiliki direktori `/srv/lab20-app` berisi konfigurasi `app.conf`, data pengguna `data.csv`, dan skrip start `run.sh`. Anda diminta membuat backup terverifikasi, lalu mensimulasikan kehilangan direktori aplikasi dan memulihkannya.

## Tugas 1: siapkan aplikasi sampel

Buat struktur berikut sebagai root dan pastikan pemiliknya sesuai:

```bash
sudo mkdir -p /srv/lab20-app/conf /var/backups/lab20 /srv/lab20-restore
sudo bash -c 'cat > /srv/lab20-app/conf/app.conf <<EOF
port=8080
data_dir=/srv/lab20-app/data
EOF
printf "id,nama\n1,ani\n2,budi\n3,citra\n" > /srv/lab20-app/data.csv
cat > /srv/lab20-app/run.sh <<EOF
#!/bin/bash
echo "server mulai port \$(grep port= /srv/lab20-app/conf/app.conf | cut -d= -f2)"
EOF
chmod +x /srv/lab20-app/run.sh'
sudo chown -R root:root /srv/lab20-app
```

Jalankan `/srv/lab20-app/run.sh` untuk mencatat perilaku awal sebelum backup.

## Tugas 2: backup dan verifikasi

Buat arsip penuh dengan path relatif, simpan checksum, dan periksa isi arsip. Simpan juga daftar file serta kepemilikan dan izin dalam file metadata:

```bash
sudo tar -czf /var/backups/lab20/app-full-$(date +%F).tar.gz -C /srv lab20-app
sudo sha256sum /var/backups/lab20/app-full-$(date +%F).tar.gz | sudo tee /var/backups/lab20/app-full-$(date +%F).tar.gz.sha256 > /dev/null
sudo sha256sum -c /var/backups/lab20/app-full-$(date +%F).tar.gz.sha256
sudo tar -tvzf /var/backups/lab20/app-full-$(date +%F).tar.gz
sudo find /srv/lab20-app -type f -exec sha256sum {} + | sort | sudo tee /var/backups/lab20/app-full-$(date +%F).sha256 > /dev/null
```

Kriteria: checksum OK, daftar arsip memuat `conf/app.conf`, `data.csv`, dan `run.sh`, dan checksum file sumber tercatat untuk pembanding setelah restore.

## Tugas 3: simulasi kehilangan data

> [!CAUTION]
> `sudo rm -rf /srv/lab20-app` menghapus direktori aplikasi secara permanen tanpa konfirmasi. Lakukan hanya di VM lab dengan snapshot, pastikan arsip backup sudah ada di `/var/backups/lab20`, dan jangan menunjuk path sistem.

Pastikan arsip berada di luar direktori aplikasi. Lalu hapus direktori aplikasi untuk simulasi:

```bash
sudo rm -rf /srv/lab20-app
test ! -e /srv/lab20-app && echo "aplikasi hilang seperti disengaja"
```

## Tugas 4: restore dan verifikasi

Ekstrak arsip ke direktori restore terlebih dahulu, verifikasi, baru tempatkan kembali ke lokasi semula:

```bash
sudo tar -xzf /var/backups/lab20/app-full-*.tar.gz -C /srv/lab20-restore
sudo diff /srv/lab20-restore/lab20-app/data.csv <(printf "id,nama\n1,ani\n2,budi\n3,citra\n")
sudo /srv/lab20-restore/lab20-app/run.sh
```

Bandingkan isi `data.csv` dengan catatan awal, lalu salin hasil restore ke lokasi asli bila verifikasi sudah benar:

```bash
sudo cp -a /srv/lab20-restore/lab20-app /srv/lab20-app
sudo /srv/lab20-app/run.sh
sudo cat /srv/lab20-app/data.csv
```

Kriteria: `run.sh` mencetak port 8080, `data.csv` berisi tiga baris pengguna, dan izin `run.sh` tetap executable. Catat berapa lama seluruh restore berlangsung.

## Tugas lanjutan

Buat arsip kedua setelah menambah satu baris pengguna, lalu uji restore ke direktori terpisah dan jelaskan mengapa arsip penuh dan arsip susulan tidak boleh dihapus sebelum ada salinan lain.

## Pembersihan

> [!TIP]
> Sebelum restore, verifikasi checksum arsip dan uji ekstrak ke `/srv/lab20-restore` lebih dulu. Bandingkan `data.csv` dengan catatan awal dan pastikan izin `run.sh` tetap executable. Dasar arsip dan verifikasi ada di [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi) dan [Backup, Verifikasi, dan Uji Restore](/system-administration/097-backup-verifikasi-dan-restore).

> [!WARNING]
> Hapus arsip backup lama hanya setelah checksum cocok, restore terbukti, dan ada salinan lain. Untuk lab ini, hapus artefak hanya setelah penilaian selesai.

Hapus artefak lab setelah verifikasi: `sudo rm -rf /srv/lab20-app /srv/lab20-restore /var/backups/lab20`. Kembalikan VM ke snapshot jika ada perubahan di luar lingkup lab. Jangan menyentuh arsip atau direktori backup lain.

## Contoh output

Verifikasi checksum dan layanan hasil restore:

Contoh output (nilai dapat berbeda):

```text
$ sudo sha256sum -c /var/backups/lab20/app-full-2026-12-20.tar.gz.sha256
/var/backups/lab20/app-full-2026-12-20.tar.gz: OK
$ sudo /srv/lab20-app/run.sh
server mulai port 8080
$ sudo wc -l /srv/lab20-app/data.csv
4 /srv/lab20-app/data.csv
```

Pelajaran terkait: [Arsip tar dan Kompresi](/system-administration/095-tar-dan-kompresi), [Backup, Verifikasi, dan Uji Restore](/system-administration/097-backup-verifikasi-dan-restore), dan [Guided Exercise 20: Mengarsipkan dan Menyalin Data](/system-administration/098-guided-exercise-20-arsip).
