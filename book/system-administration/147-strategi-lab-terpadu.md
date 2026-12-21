# Strategi Menyelesaikan Lab Terpadu

Lab terpadu sengaja tidak menyebut topik yang bermasalah. Anda harus menemukan sendiri apakah masalahnya di storage, SELinux, firewall, layanan, atau container. Pelajaran ini membahas cara kerja yang bisa diulang untuk skenario seperti itu.

## Dari gejala ke verifikasi

Jangan mulai dengan mengubah konfigurasi. Kumpulkan bukti dari kondisi sekarang: status layanan, log, port, mount, dan kebijakan SELinux. Setelah bukti terkumpul, tulis satu hipotesis yang bisa diuji, lakukan perubahan sekecil mungkin untuk menguji hipotesis itu, lalu verifikasi hasilnya dari sisi klien atau pemeriksaan yang relevan.

Urutan kerja yang aman: catat gejala persisnya, jalankan perintah baca-saja, tentukan satu penyebab yang paling mungkin, siapkan rollback, baru ubah satu hal. Setelah setiap perubahan, ulangi pemeriksaan yang sama seperti sebelumnya agar Anda tahu apa yang berubah. Catat perintah dan output penting di file supaya laporan tidak bergantung pada ingatan.

## Urutan pemeriksaan lintas topik

Gunakan urutan dari lapisan bawah ke atas. Pertama, apakah filesystem terpasang dan punya ruang? Periksa `findmnt`, `df -h`, `lsblk`, dan `/etc/fstab`. Kedua, apakah layanan berjalan? Periksa `systemctl status`, `systemctl --failed`, dan `journalctl -u <layanan> -b`. Ketiga, apakah SELinux mengizinkan? Periksa `getenforce`, `ls -Zd` pada path yang dipakai, dan `ausearch -m avc -ts recent`. Keempat, apakah proses mendengarkan port yang benar dan firewall mengizinkan? Periksa `ss -tulpn`, `firewall-cmd --list-all`, dan uji dari klien lain. Terakhir, khusus container, periksa `podman ps -a`, `podman logs`, label volume `:Z`, dan port rootless.

Urutan ini penting karena gejala yang mirip bisa berasal dari lapisan berbeda. Halaman web yang gagal dibuka bisa disebabkan firewall, layanan mati, port salah, konteks SELinux salah, atau direktori web yang kosong. Mengubah firewall padahal masalahnya konteks SELinux hanya menambah perubahan yang nanti harus di-rollback. Pemeriksaan baca-saja aman dijalankan sebelum menyimpulkan.

## Menyiapkan rollback

Sebelum perubahan berisiko, siapkan jalan kembali. Untuk VM lab, snapshot adalah cara tercepat. Untuk perubahan file, salin konfigurasi lama dengan nama yang jelas, misalnya `/etc/httpd/conf.d/portal.conf.bak`, dan catat perintah untuk mengembalikannya. Untuk perubahan firewall, ingat bahwa aturan `--permanent` baru berlaku setelah `--reload`; siapkan perintah `--remove-port` atau `--remove-service` yang setara. Untuk perubahan SSH dan firewall, pastikan Anda punya konsol VM karena aturan yang salah bisa mengunci akses SSH.

Catat titik rollback di laporan: apa yang diubah, bagaimana mengembalikannya, dan bagaimana membuktikan sistem kembali seperti semula. Bila perubahan tidak memberi hasil yang diharapkan, kembalikan dulu ke kondisi awal sebelum mencoba hipotesis berikutnya.

## Pola kegagalan yang sering muncul

- Direktori web dipindah ke `/srv`, tetapi konteks SELinux masih salah. Gejalanya 403 dan AVC di audit log; solusinya `semanage fcontext` lalu `restorecon`, bukan mematikan SELinux.
- Layanan web dipindah ke port 8080, tetapi port belum diberi label `http_port_t` dan firewall belum membuka 8080.
- Entri `/etc/fstab` memakai nama disk yang berubah atau tanpa `nofail`, sehingga boot masuk emergency. Gunakan `UUID=` hasil `blkid` dan uji dengan `mount -a`.
- Container dijalankan dengan bind mount tanpa `:Z`, atau memakai port di bawah 1024 pada mode rootless. Periksa log container dan label direktori host.
- Aturan firewall hanya ditambahkan ke runtime tanpa `--permanent`, sehingga hilang setelah reboot, atau sebaliknya lupa `--reload`.
- Setelah reboot, layanan container user tidak menyala karena linger belum aktif atau `[Install]` tidak ada di Quadlet.

## Dokumentasi bukti

Laporan yang baik berisi lima bagian singkat: gejala, bukti (perintah dan output), perubahan yang dilakukan, verifikasi setelah perubahan, dan rencana rollback. Simpan output penting di file, misalnya `sudo firewall-cmd --list-all | tee bukti-firewall.txt`, dan jangan memasukkan password, hash, atau kunci privat ke laporan. Dengan begitu, orang lain bisa mengulang pemeriksaan Anda.

- [ ] Gejala dicatat sebelum ada perubahan.
- [ ] Bukti baca-saja dikumpulkan dari tiap lapisan.
- [ ] Satu perubahan diuji dan diverifikasi sebelum perubahan berikutnya.
- [ ] Rollback disiapkan untuk setiap perubahan berisiko.
- [ ] Laporan memuat bukti, verifikasi, dan langkah rollback.
