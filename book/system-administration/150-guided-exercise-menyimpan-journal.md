# Guided Exercise: Menyimpan Journal

Latihan ini memandu Anda mengaktifkan journal persisten, membatasi ukuran dan umur log, lalu membuktikan bahwa entri tetap ada setelah reboot. Anda memerlukan akses sudo dan VM lab yang boleh direboot. Konsepnya ada di [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menyiapkan direktori `/var/log/journal`, memilih metode pengaturan `Storage=persistent`, dan membaca entri dari boot sebelumnya. Periksa keadaan awal:

```bash
sudo ls /var/log/journal
sudo grep -n "Storage" /etc/systemd/journald.conf
sudo journalctl --list-boots
```

Jika direktori belum ada dan baris `Storage` masih dikomentari, journal saat ini bersifat volatil. Keluaran `ls: cannot access '/var/log/journal': No such file or directory` justru menegaskan kondisi awal yang diharapkan.

## Langkah 1: Pilih cara pengaturan

Ada dua cara yang lazim. Cara pertama menyunting `/etc/systemd/journald.conf` langsung: cari baris `#Storage=auto`, aktifkan, lalu ubah menjadi `Storage=persistent`. Bila memakai `vim`, pencarian `/Storage=auto` dalam mode perintah membantu menemukan baris itu.

Cara kedua memakai drop-in, sehingga file bawaan paket tidak berubah:

```bash
sudo mkdir -p /etc/systemd/journald.conf.d
sudo tee /etc/systemd/journald.conf.d/10-persistent.conf >/dev/null <<'EOF'
[Journal]
Storage=persistent
SystemMaxUse=300M
MaxRetentionSec=7day
EOF
sudo cat /etc/systemd/journald.conf.d/10-persistent.conf
```

File drop-in harus berekstensi `.conf` dan berada di `/etc/systemd/journald.conf.d/`. Pilih salah satu cara, lalu lanjutkan.

## Langkah 2: Siapkan direktori dan restart journald

```bash
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix=/var/log/journal
sudo systemctl restart systemd-journald
sudo ls -ld /var/log/journal
```

Direktori `/var/log/journal` harus dimiliki `root:systemd-journal`. Setelah restart, layanan membuat subdirektori dengan nama heksadesimal panjang di dalamnya. Periksa isinya:

```bash
sudo ls /var/log/journal
sudo ls /var/log/journal/$(cat /etc/machine-id) | head -n 10
```

Nama subdirektori tiap mesin berbeda. File yang umum muncul adalah `system.journal` dan `user-1000.journal`.

## Langkah 3: Verifikasi konfigurasi aktif

```bash
systemd-analyze cat-config systemd/journald.conf | grep -E "Storage|SystemMaxUse|MaxRetentionSec"
sudo journalctl --disk-usage
sudo journalctl --list-boots
```

Perintah `systemd-analyze cat-config` menggabungkan file utama dan drop-in, jadi keluaran mencerminkan konfigurasi yang benar-benar dipakai layanan.

## Langkah 4: Buktikan journal bertahan setelah reboot

Simpan pekerjaan Anda, lalu reboot VM lab:

```bash
sudo systemctl reboot
```

Setelah login kembali, periksa daftar boot dan isi boot sebelumnya:

```bash
sudo journalctl --list-boots
sudo journalctl -b -1 -n 5 --no-pager
sudo journalctl -b -1 -p err --no-pager | tail -n 10
```

Indeks `-1` harus muncul dan direktori `/var/log/journal` masih berisi subdirektori heksadesimal beserta file `.journal`. Jika hanya ada `0`, periksa drop-in atau baris `Storage` di file utama, izin `/var/log/journal`, dan status `systemd-journald`.

> [!WARNING]
> `sudo systemctl reboot` memutus semua sesi dan proses yang berjalan. Pastikan tidak ada pekerjaan penting yang belum disimpan dan lakukan hanya di VM lab.

## Kriteria verifikasi

Latihan berhasil jika:

- `Storage=persistent` aktif, baik lewat drop-in maupun suntingan langsung.
- Direktori `/var/log/journal` dimiliki `root:systemd-journal` dan berisi subdirektori sesuai `/etc/machine-id`.
- File `.journal` seperti `system.journal` dapat dilihat di dalam subdirektori itu.
- `systemd-analyze cat-config systemd/journald.conf` menampilkan `Storage=persistent`, `SystemMaxUse=300M`, dan `MaxRetentionSec=7day` bila memakai drop-in.
- `sudo journalctl --list-boots` setelah reboot menampilkan minimal dua boot, termasuk `-1`.
- `sudo journalctl -b -1 -n 5` menampilkan entri dari boot sebelumnya.

## Pembersihan dan pemulihan

Kembalikan konfigurasi ke default. Jika memakai drop-in:

```bash
sudo rm /etc/systemd/journald.conf.d/10-persistent.conf
sudo systemctl restart systemd-journald
```

Jika menyunting file utama, kembalikan baris menjadi `#Storage=auto` sebelum restart. Direktori `/var/log/journal` boleh dibiarkan agar penyimpanan tetap persisten dengan `Storage=auto`. Jika lab meminta keadaan benar-benar volatil, hapus direktori tersebut setelah memastikan tidak ada log yang masih dibutuhkan, atau pulihkan snapshot VM.

> [!CAUTION]
> `sudo rm -rf /var/log/journal` menghapus seluruh journal tersimpan secara permanen. Pastikan path benar dan log yang diperlukan sudah diekspor sebelum menjalankannya.

Pelajaran terkait: [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), dan [Lab: Analisis dan Penyimpanan Log](/system-administration/153-lab-analisis-dan-penyimpanan-log).
