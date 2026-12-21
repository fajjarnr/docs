# Guided Exercise: File Syslog

Latihan ini mengarahkan rsyslog supaya menulis semua pesan berprioritas `debug` ke sebuah file baru, lalu menguji aturan itu dengan `logger`. Anda juga akan memicu percobaan login dan mencocokkan catatannya di file teks dengan journal. Siapkan akun dengan akses sudo, paket `rsyslog`, dan layanan `sshd` yang aktif. Konsepnya ada di [Membaca File Syslog](/system-administration/145-membaca-file-syslog).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menambah aturan di `/etc/rsyslog.d`, menjelaskan arti wildcard pada bagian fasilitas, dan menemukan pesan uji di file yang ditentukan. Periksa keadaan awal:

```bash
sudo systemctl is-active rsyslog sshd
date '+%Y-%m-%d %H:%M:%S'
sudo ls -l /var/log/messages /var/log/secure
sudo grep -n "authpriv\|^#\|RULES" /etc/rsyslog.conf | head -n 15
```

Stempel waktu di file syslog tidak mencantumkan tahun, jadi catat tanggal dan jam awal latihan untuk pencarian berikutnya.

## Langkah 1: Pahami aturan yang berlaku

Lihat dua baris yang paling sering dipakai:

```text
*.info;mail.none;authpriv.none;cron.none    /var/log/messages
authpriv.*                                  /var/log/secure
```

Baris pertama mengumpulkan pesan prioritas `info` ke atas, kecuali mail, autentikasi, dan cron. Baris kedua mengirim semua pesan `authpriv`, berapa pun prioritasnya, ke `secure`. Kata kunci `none` mencegah pesan tersimpan dua kali, sedangkan `*` berarti semua nilai.

## Langkah 2: Tambah aturan debug

Buat file `/etc/rsyslog.d/debug.conf` yang menampung semua fasilitas dengan prioritas `debug` atau lebih tinggi:

```bash
sudo tee /etc/rsyslog.d/debug.conf >/dev/null <<'EOF'
*.debug /var/log/messages-debug
EOF
sudo cat /etc/rsyslog.d/debug.conf
sudo systemctl restart rsyslog
```

Tanda bintang di sisi kiri berarti setiap fasilitas ikut cocok. Karena prioritas diurutkan dari `debug` hingga `emerg`, aturan ini menampung hampir seluruh pesan yang lewat. Restart layanan diperlukan agar rsyslog membaca file baru.

## Langkah 3: Kirim pesan uji dan periksa hasilnya

Kirim pesan dengan fasilitas `user` dan prioritas `debug`, lalu lihat ekor file tujuan:

```bash
logger -p user.debug "uji prioritas debug $(date +%T)"
sudo tail -n 10 /var/log/messages-debug
sudo grep "uji prioritas debug" /var/log/messages-debug
```

Baris yang muncul diawali waktu, nama host, `root[...]`, lalu isi pesan. Rsyslog juga mencatat baris saat layanan dihentikan dan dimulai ulang, jadi pesan uji tidak selalu menjadi baris terakhir. Jika pesan tidak muncul, periksa ejaan fasilitas, izin file, dan status rsyslog.

## Langkah 4: Cocokkan pesan autentikasi dengan journal

Coba SSH ke localhost dengan nama pengguna yang tidak ada, dua kali. Opsi `accept-new` menerima host key localhost sehingga autentikasi benar-benar dicoba:

```bash
ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=5 tidakada@localhost true || true
ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=5 tidakada@localhost true || true
sudo grep -iE "Invalid user|Failed" /var/log/secure | tail -n 5
sudo journalctl -u sshd --since "5 minutes ago" --no-pager | tail -n 10
```

Contoh keluaran (nilai dapat berbeda):

```text
Dec 21 09:16:20 servera sshd[2310]: Invalid user tidakada from 127.0.0.1 port 51012
Dec 21 09:16:21 servera sshd[2310]: Failed password for invalid user tidakada from 127.0.0.1 port 51012 ssh2
```

Aturan `authpriv.*` mengarahkan kejadian ini ke `/var/log/secure`, sementara journal menyimpan salinan terstrukturnya. Bandingkan waktu dan PID di kedua saluran.

## Kriteria verifikasi

Latihan berhasil jika:

- File `/etc/rsyslog.d/debug.conf` berisi `*.debug /var/log/messages-debug`.
- Pesan `uji prioritas debug` ditemukan di `/var/log/messages-debug` setelah rsyslog di-restart.
- Minimal dua baris `Invalid user` atau `Failed` untuk pengguna `tidakada` tercatat di `/var/log/secure`.
- Percobaan yang sama terlihat di `journalctl -u sshd` dengan waktu dan PID yang sesuai.

## Pembersihan dan pemulihan

Hapus hanya aturan yang Anda tambahkan, lalu restart rsyslog:

```bash
sudo rm /etc/rsyslog.d/debug.conf
sudo systemctl restart rsyslog
```

Biarkan file log dan entri journal tetap ada. Jangan menghapus atau menyunting file log untuk merapikan latihan, karena tindakan itu merusak jejak audit.

Pelajaran terkait: [Membaca File Syslog](/system-administration/145-membaca-file-syslog), [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal), dan [Lab: Analisis dan Penyimpanan Log](/system-administration/153-lab-analisis-dan-penyimpanan-log).
