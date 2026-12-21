# Guided Exercise: File Syslog

Latihan ini memandu Anda membaca file syslog, mengirim pesan uji dengan `logger`, lalu menemukan kejadian autentikasi yang sama di journal. Anda memerlukan akun dengan akses sudo serta layanan `rsyslog` dan `sshd` aktif. Jika `rsyslog` belum terpasang, jalankan `sudo dnf install -y rsyslog` lalu `sudo systemctl enable --now rsyslog`. Pelajari konsepnya di [Membaca File Syslog](/system-administration/145-membaca-file-syslog).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memeriksa file log rsyslog, mengirim pesan uji, dan mencocokkan catatan autentikasi antara file teks dan journal. Tidak ada konfigurasi layanan yang diubah.

```bash
sudo systemctl is-active rsyslog sshd
date '+%Y-%m-%d %H:%M:%S'
sudo ls -l /var/log/messages /var/log/secure
```

## Langkah 1: Periksa isi file log

Lihat entri terakhir dan cari aktivitas SSH:

```bash
sudo tail -n 5 /var/log/messages
sudo tail -n 5 /var/log/secure
sudo grep -i "sshd" /var/log/secure | tail -n 5
```

Perhatikan stempel waktu yang tidak memuat tahun. Catat tanggal dan jam saat latihan dimulai untuk pencarian berikutnya.

## Langkah 2: Kirim pesan uji dengan logger

Gunakan fasilitas `authpriv` agar pesan masuk ke `/var/log/secure`:

```bash
logger -p authpriv.notice -t latihan-syslog "uji syslog $(date +%T)"
sudo grep latihan-syslog /var/log/secure
sudo journalctl -t latihan-syslog --since "5 minutes ago" --no-pager
```

Pesan harus muncul di kedua saluran. Jika hanya muncul di journal, periksa status `rsyslog` dan aturan `authpriv.*` di `/etc/rsyslog.conf`.

## Langkah 3: Picu kejadian autentikasi

Coba SSH ke localhost dengan nama pengguna yang tidak ada, dua kali. Opsi `accept-new` menerima host key localhost sehingga autentikasi benar-benar dicoba:

```bash
ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=5 tidakada@localhost true || true
ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=5 tidakada@localhost true || true
sudo grep -iE "Invalid user|Failed" /var/log/secure | tail -n 5
sudo journalctl -u sshd --since "2 minutes ago" --no-pager | tail -n 10
```

Contoh output (nilai dapat berbeda):

```text
Dec 21 09:16:20 servera sshd[2310]: Invalid user tidakada from 127.0.0.1 port 51012
Dec 21 09:16:21 servera sshd[2310]: Failed password for invalid user tidakada from 127.0.0.1 port 51012 ssh2
```

Aturan `authpriv.*` di `/etc/rsyslog.conf` mengarahkan pesan autentikasi ke `/var/log/secure`. Periksa dengan `sudo grep -n "authpriv" /etc/rsyslog.conf`.

## Kriteria verifikasi

Latihan berhasil jika:

- Pesan `latihan-syslog` ditemukan di `/var/log/secure` dan `journalctl -t latihan-syslog`.
- Minimal dua baris `Invalid user` atau `Failed` untuk pengguna `tidakada` tercatat di `/var/log/secure`.
- Percobaan yang sama terlihat di `journalctl -u sshd` dengan waktu dan PID yang sesuai.

## Pembersihan dan pemulihan

Tidak ada konfigurasi yang diubah, sehingga tidak ada rollback yang diperlukan. Entri uji tetap tersimpan di log dan journal. Jangan menghapus atau menyunting file log untuk membersihkan latihan, karena tindakan itu merusak jejak audit.

Pelajaran terkait: [Membaca File Syslog](/system-administration/145-membaca-file-syslog), [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), dan [Lab: Analisis dan Penyimpanan Log](/system-administration/153-lab-analisis-dan-penyimpanan-log).
