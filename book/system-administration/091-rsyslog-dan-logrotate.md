# Rsyslog dan Rotasi Log

Tidak semua layanan menulis ke journald. Rsyslog menerima pesan dari sistem dan aplikasi lalu menuliskannya ke berkas teks di `/var/log`. Berkas itu tumbuh terus, sehingga butuh rotasi. Lesson ini membahas membaca log rsyslog, mengujinya dengan `logger`, dan mengatur rotasi lewat `logrotate` agar disk tidak penuh.

## Berkas log rsyslog

Aturan penulisan ada di `/etc/rsyslog.conf` dan `/etc/rsyslog.d/*.conf`. Nama berkas bisa berbeda tergantung paket dan aturan, tetapi yang paling sering diperiksa di RHEL 9:

```bash
tail -f /var/log/messages
tail -f /var/log/secure
tail -f /var/log/cron
```

`/var/log/messages` berisi pesan sistem umum, `/var/log/secure` mencatat autentikasi dan akses SSH, dan `/var/log/cron` mencatat eksekusi job cron. Bila layanan punya berkas sendiri seperti `/var/log/nginx/error.log`, periksa konfigurasinya. Sebelum menyimpulkan sesuatu tentang isi log, pastikan aturan rsyslog memang menulis ke berkas tersebut.

## Menguji dengan logger

`logger` mengirim pesan uji ke syslog. Ini cara cepat memastikan rsyslog berjalan dan aturan penulisan benar:

```bash
logger -p local0.notice "uji log dari admin"
logger -t backup "backup selesai"
```

Opsi `-p` menentukan fasilitas dan prioritas, sedangkan `-t` memberi tag agar pesan mudah dicari dengan `grep` atau `journalctl`. Setelah mengirim pesan, periksa berkas tujuan atau `journalctl` untuk memastikan pesan muncul. Jika tidak muncul, periksa status `systemctl status rsyslog` dan konfigurasi `/etc/rsyslog.conf`.

## Konfigurasi logrotate

`logrotate` memutar, mengompres, dan menghapus log lama sesuai `/etc/logrotate.conf` dan berkas di `/etc/logrotate.d/`. Contoh untuk aplikasi:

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

`daily` memutar setiap hari, `rotate 14` menyimpan 14 arsip, `compress` memakai gzip, dan `create` membuat berkas baru dengan izin dan pemilik tertentu. `missingok` melewati berkas yang tidak ada, `notifempty` melewati berkas kosong, dan `sharedscripts` mencegah skrip dijalankan berulang untuk setiap berkas dalam satu pola.

## Menguji dan kebersihan log

Selalu uji konfigurasi sebelum dijalankan:

```bash
logrotate -d /etc/logrotate.d/myapp
logrotate -f /etc/logrotate.d/myapp
```

`-d` adalah mode debug dan tidak mengubah berkas; gunakan untuk melihat keputusan rotasi. `-f` memaksa rotasi dan benar-benar mengubah berkas, jadi pakai dengan hati-hati. Konfigurasi yang salah bisa menghapus arsip yang masih dibutuhkan.

Kebiasaan bersih-bersih log:

- Tentukan retensi berdasarkan kebutuhan, bukan sekadar menyimpan semua. Log keamanan biasanya butuh retensi lebih lama daripada log debug.
- Pastikan setiap log aplikasi masuk `logrotate`, bukan dibiarkan memenuhi disk.
- Jangan menulis password, token, atau data pribadi ke log.
- Periksa `df -h /var` dan `journalctl --disk-usage` secara berkala; disk penuh sering dimulai dari log.
- Untuk banyak host, pertimbangkan pengiriman log ke server pusat, tetapi tetap butuh kebijakan retensi dan ukuran.

## Ringkasan

Rsyslog menulis log ke berkas teks klasik seperti `messages`, `secure`, dan `cron`; gunakan `logger` untuk memastikan jalurnya bekerja. Setiap log yang tumbuh harus tercakup konfigurasi `logrotate`, dan selalu uji dengan `logrotate -d` sebelum rotasi nyata. Jaga retensi dan ukuran agar disk tidak penuh serta data sensitif tidak bocor ke log.
