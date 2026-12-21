# Lab 02: Registrasi dan Verifikasi Repositori

Lab ini menguji alur kerja setelah instalasi: memastikan sistem berhak memakai repositori, memilih paket dari repo yang tepat, lalu mencatat pembersihannya. Gunakan VM lab dengan snapshot dan akses konsol.

## Tujuan dan persiapan

Anda perlu mendaftarkan atau memeriksa sistem lab, mengidentifikasi repo BaseOS dan AppStream, memasang satu paket dari repo yang benar, dan mendokumentasikan pembersihan. Siapkan kredensial lab tanpa menuliskannya ke catatan, shell history, atau file skrip. Jika memakai Rocky Linux atau AlmaLinux 9, bagian registrasi dilewati dan diganti pemeriksaan repo lokal; jangan memaksakan `subscription-manager`.

Buat direktori kerja `~/lab02` dan simpan bukti di dalamnya. Jangan mengganti nama host atau mengubah repo sistem di luar keperluan lab.

## Tugas

1. Periksa apakah VM sudah terdaftar dan memiliki langganan aktif. Jika belum, daftarkan memakai kredensial yang diberikan. Untuk RHEL, gunakan `subscription-manager register` dengan opsi `--username` agar password diminta secara interaktif. Jika pengajar hanya memberi organization ID dan activation key, ikuti prosedur yang diberikan tanpa menyimpan key di catatan atau skrip. Setelah terdaftar, pasang langganan yang sesuai, misalnya dengan `subscription-manager attach --auto`. Jika sudah terdaftar, catat identitas sistem dan jangan mendaftar ulang. Jangan menjalankan `unregister` pada tahap ini.
2. Verifikasi bahwa repo BaseOS dan AppStream aktif. Di RHEL, periksa dengan `subscription-manager repos --list-enabled` dan `dnf repolist --enabled`. Di Rocky atau AlmaLinux, gunakan `dnf repolist --enabled` dan periksa definisi di `/etc/yum.repos.d/`. Catat nama repo persis seperti yang muncul.
3. Pilih satu paket kecil dari AppStream yang belum terpasang, misalnya `tree` jika tersedia. Sebelum memasang, buktikan asal paket dengan `dnf info <paket>`. Pasang paket itu, lalu buktikan lagi dari repo mana paket diambil menggunakan `dnf history info last` dan `rpm -q <paket>`.
4. Tulis laporan `~/lab02/catatan-registrasi.txt` yang memuat: status registrasi, nama repo BaseOS dan AppStream, nama paket, asal repo, hasil instalasi, perintah verifikasi, dan rencana pembersihan. Jangan menyertakan password, token, atau activation key.
5. Lakukan pembersihan hanya untuk paket yang baru Anda pasang. Hapus dengan `sudo dnf remove <paket>`, lalu catat hasil `rpm -q <paket>`. Jika paket sudah ada sebelum lab, jangan menghapusnya. Biarkan VM tetap terdaftar karena dipakai latihan berikutnya.

## Kriteria verifikasi

Lab selesai jika `subscription-manager status` menunjukkan kondisi yang benar di RHEL atau laporan menjelaskan jalur alternatif dengan jelas, `dnf repolist --enabled` memuat BaseOS dan AppStream, paket yang dipilih terbukti berasal dari repo yang benar, dan laporan memuat hasil pembersihan. Periksa juga:

```bash
test -s ~/lab02/catatan-registrasi.txt && echo "laporan lengkap"
ls -l ~/lab02
```

Jika paket sudah tidak ada setelah pembersihan, `rpm -q` akan mengembalikan kode keluar bukan nol. Itu bukti yang diharapkan; catat kodenya di laporan, bukan menganggapnya kegagalan lab.

Contoh output (nilai dapat berbeda):

```text
package tree is not installed
```

```text
laporan lengkap
total 4
-rw-r--r--. 1 andi andi 812 Dec 21 10:15 catatan-registrasi.txt
```

Sebelum lab dimulai, pastikan Anda memahami alur registrasi di [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori) dan langkah repo lokal di [Guided Exercise 02: Subscription dan Repositori](/system-administration/008-guided-exercise-02-subscription).

> [!WARNING]
> Jangan menuliskan password, token, atau activation key ke laporan, skrip, atau riwayat shell. Jika memakai activation key, ikuti prosedur pengajar tanpa menyalin nilainya ke file.

## Pembersihan dan pemulihan

Hapus paket uji sebelum meninggalkan lab. Jika Anda tidak sengaja mengubah definisi repo atau langganan, pulihkan snapshot `lab02-awal`. Pelepasan langganan hanya dilakukan saat VM akan dihapus: di RHEL jalankan `sudo subscription-manager unregister`, tetapi jangan jalankan pada mesin bersama atau sebelum pengajar menyatakan VM boleh dihapus. Di Rocky atau AlmaLinux tidak ada langkah pelepasan langganan; cukup pastikan tidak ada file repo tambahan yang tertinggal.

Pelajaran terkait: [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori), [Guided Exercise 02: Subscription dan Repositori](/system-administration/008-guided-exercise-02-subscription), dan [Memilih Edisi dan Merencanakan Dukungan RHEL](/system-administration/007-edisi-dan-dukungan-rhel).
