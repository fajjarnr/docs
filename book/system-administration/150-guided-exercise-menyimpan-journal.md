# Guided Exercise: Menyimpan Journal

Latihan ini memandu Anda mengaktifkan journal persisten, membatasi ukuran dan umur log, lalu memverifikasinya setelah reboot. Anda memerlukan akses sudo dan VM lab yang boleh direboot. Pelajari konsepnya di [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat konfigurasi drop-in journald, menyiapkan direktori `/var/log/journal`, dan membuktikan journal bertahan lintas boot. Periksa keadaan:

```bash
ls -ld /var/log/journal 2>/dev/null || echo "direktori journal belum ada"
sudo grep -n "Storage" /etc/systemd/journald.conf
sudo journalctl --list-boots
```

Jika direktori belum ada dan `Storage` masih dikomentari, journal saat ini bersifat volatile.

## Langkah 1: Buat drop-in konfigurasi

Buat file drop-in yang menetapkan penyimpanan persisten, batas ukuran, dan retensi:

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

File drop-in harus berekstensi `.conf` dan berada di direktori `/etc/systemd/journald.conf.d/`.

## Langkah 2: Siapkan direktori dan restart journald

```bash
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix=/var/log/journal
sudo systemctl restart systemd-journald
sudo ls -ld /var/log/journal
sudo ls -l /var/log/journal/$(cat /etc/machine-id) | head -n 5
```

Direktori `/var/log/journal` harus dimiliki `root:systemd-journal`. Di dalamnya, subdirektori sesuai `/etc/machine-id` berisi file seperti `system.journal`.

## Langkah 3: Verifikasi konfigurasi aktif

Periksa:

```bash
systemd-analyze cat-config systemd/journald.conf | grep -E "Storage|SystemMaxUse|MaxRetentionSec"
sudo journalctl --disk-usage
sudo journalctl --list-boots
```

## Langkah 4: Buktikan journal bertahan setelah reboot

Simpan pekerjaan Anda, lalu reboot VM lab:

```bash
sudo systemctl reboot
```

Setelah login kembali, periksa daftar boot:

```bash
sudo journalctl --list-boots
sudo journalctl -b -1 -n 5 --no-pager
sudo journalctl -b -1 -p err --no-pager | tail -n 10
```

Indeks `-1` harus muncul. Jika hanya ada `0`, periksa drop-in, `/var/log/journal`, dan status `systemd-journald`.

> [!WARNING]
> `sudo systemctl reboot` memutus semua sesi dan proses yang berjalan. Pastikan tidak ada pekerjaan penting yang belum disimpan dan lakukan hanya di VM lab.

## Kriteria verifikasi

Latihan berhasil jika:

- File `/etc/systemd/journald.conf.d/10-persistent.conf` ada dan berisi `Storage=persistent`.
- Direktori `/var/log/journal` dimiliki `root:systemd-journal` dan berisi subdirektori sesuai `/etc/machine-id`.
- `systemd-analyze cat-config systemd/journald.conf` menampilkan `Storage=persistent`, `SystemMaxUse=300M`, dan `MaxRetentionSec=7day`.
- `sudo journalctl --list-boots` setelah reboot menampilkan minimal dua boot, termasuk `-1`.
- `sudo journalctl -b -1 -n 5` menampilkan entri dari boot sebelumnya.

## Pembersihan dan pemulihan

Kembalikan konfigurasi ke default dengan menghapus drop-in, lalu restart layanan:

```bash
sudo rm /etc/systemd/journald.conf.d/10-persistent.conf
sudo systemctl restart systemd-journald
```

Direktori `/var/log/journal` boleh dibiarkan agar penyimpanan tetap persisten dengan `Storage=auto`. Jika lab meminta keadaan benar-benar volatil, hapus direktori tersebut setelah memastikan tidak ada log yang masih dibutuhkan, atau pulihkan snapshot VM.

> [!CAUTION]
> `sudo rm -rf /var/log/journal` menghapus seluruh journal tersimpan secara permanen. Pastikan path benar dan log yang diperlukan sudah diekspor sebelum menjalankannya.

Pelajaran terkait: [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), dan [Lab: Analisis dan Penyimpanan Log](/system-administration/153-lab-analisis-dan-penyimpanan-log).
