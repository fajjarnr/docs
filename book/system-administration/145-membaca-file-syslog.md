# Membaca File Syslog

File teks di bawah `/var/log` tetap menjadi cara tercepat untuk melihat jejak kejadian sistem. Rsyslog menulis ke sana berdasarkan dua sifat setiap pesan: fasilitas yang menyebut asalnya dan prioritas yang menyebut tingkat kepentingannya. Begitu Anda memahami pasangan itu, pencarian menjadi jauh lebih terarah daripada membaca seluruh file dari awal.

## Fasilitas dan prioritas

Fasilitas adalah subsystem yang menghasilkan pesan. Prioritas menggambarkan seberapa serius pesan itu. Keduanya diberikan oleh program pengirim, lalu dipakai rsyslog untuk memutuskan ke mana pesan dikirim.

Fasilitas standar yang dikenal rsyslog:

| Kode | Fasilitas | Asal pesan |
| --- | --- | --- |
| 0 | kern | Kernel |
| 1 | user | Pesan tingkat pengguna |
| 2 | mail | Sistem surat |
| 3 | daemon | Daemon sistem |
| 4 | auth | Autentikasi dan keamanan |
| 5 | syslog | Pesan internal syslog |
| 6 | lpr | Printer |
| 7 | news | Berita jaringan |
| 8 | uucp | Protokol UUCP |
| 9 | cron | Penjadwal waktu |
| 10 | authpriv | Otorisasi non-sistem |
| 11 | ftp | Protokol FTP |
| 16-23 | local0 sampai local7 | Pesan lokal yang ditentukan sendiri |

Prioritas diurutkan dari yang paling mendesak:

| Kode | Prioritas | Arti |
| --- | --- | --- |
| 0 | emerg | Sistem tidak bisa dipakai |
| 1 | alert | Tindakan harus segera diambil |
| 2 | crit | Kondisi kritis |
| 3 | err | Galat non-kritis |
| 4 | warning | Peringatan |
| 5 | notice | Kejadian normal yang layak dicatat |
| 6 | info | Informasi rutin |
| 7 | debug | Pesan untuk debugging |

## Aturan rsyslog

Rsyslog membaca aturan dari `/etc/rsyslog.conf` dan dari setiap file berakhiran `.conf` di `/etc/rsyslog.d`. Paket perangkat lunak bisa menambah aturan sendiri dengan meletakkan file di direktori tersebut.

Satu baris aturan terdiri dari dua bagian. Sisi kiri menentukan fasilitas dan prioritas yang cocok, sisi kanan menentukan tujuan, biasanya sebuah file. Tanda bintang adalah wildcard yang mencocokkan semua nilai. Kata kunci `none` pada bagian prioritas mengecualikan fasilitas tertentu dari file itu, sehingga pesan tidak tersimpan dua kali. Pesan memang boleh cocok dengan beberapa aturan sekaligus dan masuk lebih dari satu file. Selain disimpan, pesan juga bisa ditampilkan ke terminal semua user yang sedang login; inilah yang terjadi pada prioritas `emerg`.

Contoh aturan bawaan yang paling relevan:

```text
#### RULES ####

#kern.*                                                 /dev/console
*.info;mail.none;authpriv.none;cron.none                /var/log/messages
authpriv.*                                              /var/log/secure
mail.*                                                  -/var/log/maillog
cron.*                                                  /var/log/cron
*.emerg                                                 :omusrmsg:*
uucp,news.crit                                          /var/log/spooler
local7.*                                                /var/log/boot.log
```

Perhatikan bahwa aturan `messages` sengaja membuang mail, autentikasi, dan cron supaya ketiganya tidak menggandakan catatan di file umum. Pesan autentikasi masuk `secure` yang izin aksesnya dibatasi, sedangkan pesan boot dari `local7` masuk `boot.log`.

Rincian seluruh kemampuan rsyslog ada di halaman manual `rsyslog.conf(5)` dan dokumentasi HTML di `/usr/share/doc/rsyslog/html/index.html` yang disediakan paket `rsyslog-doc`. Panduan *Troubleshooting Problems Using Log Files* untuk RHEL 9 ada di https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/configuring_basic_system_settings/assembly_troubleshooting-problems-using-log-files_configuring-basic-system-settings.

## File yang paling sering dibaca

Nama dan isi file bergantung pada layanan yang terpasang. Pada RHEL 9 dengan rsyslog aktif, file yang umum ditemukan:

- `/var/log/messages`: pesan sistem umum, layanan, dan kernel.
- `/var/log/secure`: autentikasi, `sshd`, `sudo`, dan `su`.
- `/var/log/cron`: eksekusi job cron dan at.
- `/var/log/maillog`: aktivitas mail server.
- `/var/log/boot.log`: pesan proses boot.
- `/var/log/audit/audit.log`: catatan auditd, termasuk peristiwa SELinux.
- `/var/log/dnf.log`: transaksi paket DNF.

Layanan aplikasi dapat menulis file sendiri, misalnya `/var/log/httpd/access_log`.

## Membaca dan memantau entri

Gunakan `tail` untuk entri terakhir, `tail -f` untuk mengikuti file yang sedang bertambah, `less` untuk menelusuri, dan `grep` untuk mencari kata kunci:

```bash
sudo tail -n 5 /var/log/messages
sudo tail -f /var/log/secure
sudo grep -i "failed" /var/log/secure | tail -n 10
sudo less /var/log/messages
```

Entri terlama ada di awal file dan entri terbaru di akhir. Format default rsyslog adalah `MMM d HH:MM:SS hostname program[PID]: pesan` tanpa tahun. Sebagai contoh:

```text
Mar 20 20:11:48 localhost sshd[1433]: Failed password for admin from 192.0.2.10 port 59344 ssh2
```

Potongan `Mar 20 20:11:48` adalah waktu, `localhost` host pengirim, `sshd[1433]` program beserta PID, dan sisanya isi pesan. Karena tahun tidak ditulis, bandingkan dengan `timedatectl` atau gunakan `journalctl -o short-iso` yang menyertakan timestamp lengkap.

Untuk memantau percobaan login, jalankan `tail -f /var/log/secure` di satu terminal, lalu lakukan koneksi SSH di terminal lain. Entri seperti `Accepted password` dan `pam_unix(sshd:session): session opened for user ...` akan muncul langsung di terminal pertama. Ini cara praktis mereproduksi masalah tanpa menunggu sampai seluruh file selesai ditulis.

## Menguji alur dengan logger

`logger` mengirim pesan ke rsyslog seolah pesan itu berasal dari aplikasi. Secara default pesan memakai fasilitas `user` dengan prioritas `notice` (`user.notice`) sampai Anda menentukan lain lewat `-p`. Opsi `-t` memberi tag pengenal.

```bash
logger -p authpriv.notice -t uji-syslog "uji alur log $(date +%T)"
sudo tail -n 2 /var/log/secure
sudo journalctl -t uji-syslog -n 1 --no-pager
```

Dengan `authpriv.notice`, pesan masuk `/var/log/secure` karena aturan `authpriv.*`. Pesan `local0.notice` biasanya berakhir di `/var/log/messages` lewat aturan `*.info`, bukan di `secure`. Untuk menguji jalur boot, kirim `logger -p local7.notice "Log entry created on host"` dan pesan akan masuk `/var/log/boot.log`.

Contoh keluaran (nilai dapat berbeda):

```text
$ logger -p authpriv.notice -t uji-syslog "uji alur log 09:10:11"
$ sudo tail -n 1 /var/log/secure
Dec 21 09:10:11 servera uji-syslog[3456]: uji alur log 09:10:11
```

Jika pesan muncul di journal tetapi tidak di file, periksa aturan rsyslog dan status layanannya.

## Rotasi log

`logrotate` memutar, mengompres, dan membuang log lama agar direktori `/var/log` tidak penuh. Saat diputar, file lama diberi akhiran tanggal, misalnya `/var/log/messages` berubah menjadi `/var/log/messages-20220320` jika rotasi terjadi pada 2022-03-20. Setelah itu file baru dibuat dan layanan yang menulis log diberi tahu. Setelah sekitar empat minggu, arsip paling awal dibuang untuk menghemat ruang.

Proses harian yang dijadwalkan menjalankan `logrotate` dan memeriksa kebutuhan rotasi setiap file. Kebanyakan log diputar mingguan, tetapi ada yang lebih cepat, lebih lambat, atau diputar ketika mencapai ukuran tertentu. Konfigurasi utama ada di `/etc/logrotate.conf`, sedangkan aturan per aplikasi diletakkan di `/etc/logrotate.d/`. Contoh untuk log aplikasi:

```text
/var/log/myapp/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 myapp myapp
    sharedscripts
    postrotate
        systemctl reload myapp >/dev/null 2>&1 || true
    endscript
}
```

`daily` memutar setiap hari, `rotate 14` menyimpan 14 arsip, `compress` memakai gzip, dan `create` membuat file baru dengan izin serta pemilik tertentu. `missingok` melewati file yang tidak ada, sedangkan `notifempty` melewati file kosong. Uji konfigurasi tanpa mengubah file dengan `sudo logrotate -d /etc/logrotate.d/<nama>`.

> [!CAUTION]
> `logrotate -f` langsung memutar file dan dapat menghapus arsip lama sesuai nilai `rotate`. Jalankan mode debug lebih dulu dan jangan arahkan konfigurasi uji ke log layanan produksi.

## Kebersihan dan keamanan log

Tentukan retensi sesuai kebutuhan: log keamanan biasanya disimpan lebih lama daripada log debug. Pastikan setiap log aplikasi tercakup logrotate. Jangan menulis password, token, atau data pribadi ke log. Periksa ruang disk dengan `df -h /var` dan `sudo du -sh /var/log`.

> [!TIP]
> Jangan menghapus file log aktif secara manual. Gunakan rotasi atau batas retensi agar file tetap dimiliki layanan dan tidak memutus file descriptor yang sedang terbuka.

Halaman manual `logger(1)`, `tail(1)`, `rsyslog.conf(5)`, dan `logrotate(8)` serta dokumentasi rsyslog di atas adalah rujukan ketika aturan yang lebih rumit diperlukan.

## Checklist

- [ ] Ketahui arti fasilitas dan prioritas serta cara keduanya memilih file tujuan.
- [ ] Kenali `none`, wildcard `*`, dan pengiriman `emerg` ke terminal semua user.
- [ ] Ketahui fungsi `/var/log/messages`, `/var/log/secure`, dan `/var/log/cron`.
- [ ] Baca dan saring file log dengan `tail`, `tail -f`, `less`, dan `grep`.
- [ ] Kirim pesan uji dengan `logger -p` dan temukan kembali di file atau journal.
- [ ] Tulis aturan rotasi dengan `daily`, `rotate`, `compress`, dan `create`, lalu uji dengan `logrotate -d`.

Pelajaran terkait: [Menjelaskan Arsitektur Log Sistem](/system-administration/143-menjelaskan-arsitektur-log-sistem), [Guided Exercise: File Syslog](/system-administration/146-guided-exercise-file-syslog), dan [Membaca Entri System Journal](/system-administration/147-membaca-entri-system-journal).
