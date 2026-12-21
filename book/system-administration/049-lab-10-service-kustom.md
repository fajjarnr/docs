# Lab 10: Membuat Service Kustom

Pada lab ini Anda membuat layanan sendiri dari nol: sebuah skrip kecil yang berjalan terus, dikelola systemd, memakai user khusus, dan menulis bukti aktivitas ke log. Semua perubahan dilakukan di lab VM dengan snapshot yang tersedia.

## Tujuan

- Membuat user sistem untuk menjalankan layanan.
- Menulis skrip dan unit file kustom.
- Mengaktifkan layanan saat boot dan memverifikasi log serta perilaku restart.
- Membersihkan seluruh artefak lab.

## Persiapan dan skenario

Siapkan lab VM RHEL 9 dengan akses `sudo`. Buat snapshot bernama `sebelum-lab-10` sebelum mulai. Anda perlu akses konsol atau SSH; koneksi tidak akan terganggu karena layanan ini tidak memakai port jaringan.

Layanan bernama `lab-heartbeat` menulis satu baris berisi timestamp ke `/var/log/lab-heartbeat.log` setiap lima detik. Layanan berjalan sebagai user sistem `labsvc` tanpa shell login dan tanpa home directory. Skrip disimpan di `/usr/local/bin/lab-heartbeat.sh`, unit di `/etc/systemd/system/lab-heartbeat.service`.

## Tugas

1. Pastikan snapshot sudah dibuat dan catat waktu pembuatannya.
2. Buat user sistem `labsvc` tanpa shell login dan tanpa home directory.
3. Tulis skrip loop yang menambahkan timestamp ke `/var/log/lab-heartbeat.log` setiap lima detik. Skrip harus dapat dieksekusi dan log harus bisa ditulis oleh `labsvc`. Pastikan kepemilikan log benar, misalnya dengan menyiapkan file log lebih dulu dan mengatur pemiliknya.
4. Tulis unit `lab-heartbeat.service`. Unit harus memakai `Type=simple`, `User=labsvc`, `ExecStart` dengan path absolut ke skrip, `Restart=on-failure`, `RestartSec=5`, `After=network.target`, dan `WantedBy=multi-user.target`. Jangan memakai `Restart=always` agar perilaku kegagalan lebih jelas diamati.
5. Muat ulang systemd, aktifkan layanan saat boot, lalu nyalakan. Periksa bahwa statusnya `active (running)` dan `enabled`.
6. Tunggu sekitar 15 detik, lalu tunjukkan isi `/var/log/lab-heartbeat.log` dan beberapa baris `journalctl -u lab-heartbeat`. Pastikan baris bertambah.
7. Uji restart otomatis. Catat `MainPID` dengan `systemctl show -p MainPID lab-heartbeat`, hentikan proses itu memakai `sudo kill <PID>`, lalu tunggu beberapa detik. Periksa PID baru dan nilai `NRestarts` meningkat.
8. Uji boot (opsional, hanya di lab VM dengan snapshot). Reboot VM, login kembali, lalu pastikan layanan aktif dan log bertambah tanpa Anda menjalankannya manual.
9. Cleanup: hentikan dan nonaktifkan layanan, hapus unit, jalankan `daemon-reload` dan `reset-failed`, hapus skrip, log, dan user `labsvc`.

Contoh output (nilai dapat berbeda):

```text
$ systemctl status lab-heartbeat --no-pager
lab-heartbeat.service - Lab heartbeat
     Loaded: loaded (/etc/systemd/system/lab-heartbeat.service; enabled; preset: disabled)
     Active: active (running) since Mon 2026-12-21 10:02:11 UTC; 42s ago
   Main PID: 5120 (lab-heartbeat.s)
$ tail -n 3 /var/log/lab-heartbeat.log
2026-12-21T10:02:16+00:00 heartbeat
2026-12-21T10:02:21+00:00 heartbeat
2026-12-21T10:02:26+00:00 heartbeat
```

> [!TIP]
> Jalankan `systemd-analyze verify /etc/systemd/system/lab-heartbeat.service` dan `systemctl cat lab-heartbeat` sebelum start untuk memastikan unit dan drop-in terbaca benar. Ingat `daemon-reload` setelah setiap perubahan unit.

> [!WARNING]
> Uji reboot hanya di VM lab yang sudah di-snapshot. Jangan menguji restart layanan atau reboot pada server produksi tanpa rencana pemulihan.

## Kriteria keberhasilan dan cleanup

- User `labsvc` ada dan tidak memiliki shell login.
- Unit `lab-heartbeat.service` valid dan lolos `systemd-analyze verify /etc/systemd/system/lab-heartbeat.service`.
- Saat aktif, log bertambah paling sedikit tiga baris dalam 15 detik.
- Setelah proses utama dimatikan paksa, systemd menjalankannya kembali dan PID berubah.
- Setelah cleanup, `systemctl status lab-heartbeat` menyatakan unit tidak ditemukan, file skrip dan log sudah terhapus, dan user tidak ada lagi.

Simpan keluaran pemeriksaan yang diminta sebelum menghapus. Urutan cleanup yang aman: `sudo systemctl disable --now lab-heartbeat`, `sudo rm /etc/systemd/system/lab-heartbeat.service`, `sudo systemctl daemon-reload`, `sudo systemctl reset-failed`, lalu hapus skrip, log, dan user. Bila layanan berperilaku di luar dugaan, perbaiki unitnya, jalankan `daemon-reload`, lalu `restart`; bila VM ingin dikembalikan bersih, kembalikan snapshot `sebelum-lab-10`.

## Tantangan

Tambahkan drop-in yang mengubah `RestartSec` menjadi 10 detik dan menambahkan variabel lingkungan `INTERVAL=10` tanpa menyunting file unit utama. Pastikan `systemctl cat lab-heartbeat` menampilkan drop-in tersebut dan ubah skrip agar membaca `INTERVAL`. Panduan drop-in ada di [Unit File dan Operasi systemd](/system-administration/046-unit-file-dan-operasi-lanjut).

Pelajaran terkait: [Unit File dan Operasi systemd](/system-administration/046-unit-file-dan-operasi-lanjut) dan [Guided Exercise 10: Mengelola Service systemd](/system-administration/048-guided-exercise-10-systemd).
