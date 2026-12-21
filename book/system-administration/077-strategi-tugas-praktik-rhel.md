# Strategi Menyelesaikan Tugas Praktik RHEL

Tugas praktik admin jarang gagal karena satu perintah yang tidak dikenal. Kegagalan lebih sering datang dari salah membaca kebutuhan, melompat ke langkah akhir, atau lupa memeriksa keadaan awal. Lesson ini membahas cara mengerjakan tugas praktis secara terstruktur agar waktu habis di pekerjaan yang benar, bukan di perbaikan yang tidak perlu.

## Baca kebutuhan dan periksa keadaan awal

Sebelum menjalankan perintah, tulis ulang syarat tugas dalam daftar singkat: apa yang harus ada, siapa yang boleh mengakses, dan bagaimana hasilnya dibuktikan. Kebutuhan seperti "user `dev1` bisa menulis ke `/srv/appdata`" berarti ada tiga hal yang harus benar: direktorinya ada, grupnya benar, dan izinnya mengizinkan.

Periksa juga keadaan awal, karena tugas sering mensyaratkan "jangan ubah yang lain":

```bash
id dev1 2>/dev/null || echo "dev1 belum ada"
ls -ld /srv/appdata 2>/dev/null || echo "direktori belum ada"
firewall-cmd --list-services
systemctl is-enabled httpd nginx 2>/dev/null
```

Catat hasilnya di catatan singkat. Kondisi awal ini nanti dipakai untuk memastikan Anda tidak merusak layanan yang sedang berjalan dan untuk menentukan langkah rollback.

## Memecah tugas menjadi langkah kecil

Urutkan pekerjaan dari fondasi ke lapisan atas. Untuk skenario server baru, urutannya biasanya: paket, user dan grup, direktori dan izin, konfigurasi layanan, firewall, lalu verifikasi. Setiap langkah kecil menghasilkan satu perintah atau satu berkas yang bisa diperiksa sebelum lanjut.

Pola kerja yang aman adalah ubah, verifikasi, baru lanjut:

```bash
groupadd appteam
usermod -aG appteam dev1
id dev1 | grep -q appteam && echo "OK grup"
mkdir -p /srv/appdata
chgrp appteam /srv/appdata
chmod 2770 /srv/appdata
```

Jika satu baris gagal, jangan lanjut ke baris berikutnya sambil berharap masalah hilang. Perbaiki dulu, karena kesalahan izin atau nama unit akan menghasilkan pesan yang membingungkan di langkah berikutnya.

## Waktu, batas, dan catatan rollback

Tugas praktik biasanya dibatasi waktu. Kelompokkan pekerjaan menjadi blok 10 sampai 15 menit dan tandai checkpoint di tiap blok. Jika satu blok melewati batas, jangan terus menekan; tuliskan gejalanya, coba satu perintah diagnosa yang paling informatif, lalu lanjut ke bagian lain yang bisa dikerjakan.

Siapkan rollback untuk setiap perubahan yang berisiko: salin berkas sebelum diedit, catat perintah yang membuka firewall, dan simpan nama unit yang Anda aktifkan. Contoh kebiasaan sederhana:

```bash
cp -a /etc/ssh/sshd_config /etc/ssh/sshd_config.bak
firewall-cmd --list-all > /root/fw-sebelum.txt
```

Dengan begitu, jika verifikasi akhir gagal, Anda bisa kembali ke keadaan semula tanpa menebak apa yang berubah. Ini terutama penting untuk perubahan pada layanan yang mungkin dipakai koneksi SSH Anda sendiri.

## Jebakan umum

Beberapa kesalahan berulang di tugas praktik RHEL 9. Pertama, izin dan kepemilikan: `chmod 770` pada direktori bersama tanpa setgid membuat berkas baru dimiliki grup primer pembuatnya. Periksa dengan `ls -ld` dan uji dari akun kedua. Kedua, nama unit: timer `backup.timer` memicu `backup.service`, sedangkan `httpd` dan `nginx` adalah layanan berbeda; cek dengan `systemctl list-unit-files | grep nama`. Ketiga, `firewall-cmd` tanpa `--permanent` hanya berlaku sampai reload berikutnya, dan perubahan permanen belum aktif sebelum `--reload`. Keempat, entri `/etc/fstab` yang salah dapat membuat sistem gagal boot; selalu uji dengan `mount -a` dan periksa `blkid` sebelum reboot, lalu siapkan konsol cadangan di VM. Kelima, perintah `systemctl enable --now` tidak otomatis memuat ulang unit baru; jalankan `daemon-reload` lebih dulu.

## Ringkasan

Kerjakan tugas praktik dengan urutan tetap: baca kebutuhan, periksa keadaan awal, pecah menjadi langkah kecil, verifikasi tiap langkah, dan simpan catatan rollback. Kelola waktu dengan checkpoint dan waspadai jebakan izin, nama unit, firewall, dan fstab. Kebiasaan ini membuat hasil bisa dipertanggungjawabkan, bukan sekadar selesai.
