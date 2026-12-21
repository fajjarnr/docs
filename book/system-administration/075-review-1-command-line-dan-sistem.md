# Review 1: Command Line dan Sistem

Review ini menguji materi Unit 1 sampai Unit 3 lewat skenario praktis, bukan kuis pilihan ganda. Anda akan memakai shell, berkas teks, bantuan, user, grup, dan izin akses. Setiap latihan punya checkpoint yang bisa diperiksa dan petunjuk yang bisa dibaca saat macet. Kerjakan semuanya di mesin virtual RHEL 9 yang boleh dimodifikasi.

## Cara memakai review ini

Siapkan satu VM RHEL 9 dengan akses root lewat `sudo` dan konsol cadangan. Pastikan VM bisa di-snapshot sebelum latihan dimulai. Kerjakan setiap latihan tanpa melihat petunjuk lebih dulu, lalu periksa checkpoint. Jika checkpoint tidak tercapai, baca petunjuk dan ulangi dari awal. Jangan mengerjakan latihan pengguna, service, atau filesystem di server produksi.

Fokus penilaiannya bukan hafalan perintah, tetapi kemampuan memilih alat yang tepat dan memverifikasi hasil dari sisi lain. Catat perintah yang Anda pakai agar mudah dibandingkan dengan catatan troubleshooting nanti.

## Lab 1: Berkas, teks, dan bantuan

Skenario: buat direktori `/srv/latihan/log`, salin semua berkas `.conf` dari `/etc` tingkat pertama ke dalamnya, lalu buat laporan berisi jumlah baris setiap berkas. Setelah itu buat catatan berisi ringkasan temuan dan simpan di `/srv/latihan/catatan.txt`.

Checkpoint:

- `ls /srv/latihan/log` memuat berkas `.conf` tanpa subdirektori.
- Laporan menampilkan nama berkas dan jumlah barisnya.
- Catatan bisa diedit dan disimpan dengan `vim` atau `nano`.
- Anda bisa menunjukkan bagian `man` yang menjelaskan opsi yang dipakai.

Petunjuk: gunakan `mkdir -p` lalu `find /etc -maxdepth 1 -name '*.conf' -exec cp {} /srv/latihan/log/ \;`. Untuk menghitung baris, pakai `wc -l`. Baca `man find` pada bagian `-maxdepth` dan `-exec`. Di `vim`, tekan `i` untuk mulai mengetik, `Esc`, lalu `:wq` untuk menyimpan. Jika ragu soal sintaks, `--help` lebih cepat daripada menebak.

## Lab 2: User, grup, dan izin

Skenario: tim aplikasi membutuhkan direktori bersama `/srv/appdata`. Anggota grup `appteam` harus bisa membaca dan menulis di sana. User `dev1` dan `dev2` harus masuk grup tersebut. User lain tidak boleh menulis, dan berkas baru di dalam direktori harus otomatis dimiliki grup `appteam`.

Checkpoint:

- `id dev1` menampilkan `appteam` sebagai grup tambahan.
- `ls -ld /srv/appdata` menunjukkan grup `appteam` dan setgid (`2750` atau serupa).
- `getfacl /srv/appdata` sesuai kebutuhan bila Anda memakai ACL.
- `sudo -u dev1 touch /srv/appdata/coba` berhasil, sedangkan user di luar grup gagal.

Petunjuk: buat grup dengan `groupadd appteam`, tambahkan user dengan `usermod -aG appteam dev1`, lalu atur kepemilikan dengan `chgrp appteam /srv/appdata` dan `chmod 2770 /srv/appdata`. Keanggotaan grup baru aktif pada sesi login baru atau setelah `newgrp appteam`.

Verifikasi juga dari sisi lain: coba tulis sebagai user yang bukan anggota. Jika berhasil, periksa izin `other` dan ACL. Jangan hanya menguji satu akun.

## Checklist

- Saya bisa membuat, menyalin, memindahkan, mencari, dan mengarsipkan berkas dari command line.
- Saya bisa memakai `man`, `--help`, dan `info` saat lupa opsi perintah.
- Saya bisa mengedit berkas teks dengan `vim` atau `nano` tanpa keluar tanpa sengaja.
- Saya bisa membuat user dan grup, mengatur izin octal, setgid, dan ACL, lalu memverifikasinya dari akun berbeda.

Jika ada item yang belum yakin, ulangi latihan terkait, bukan hanya membaca ulang. Review berikutnya melanjutkan ke proses, layanan, SSH, jaringan, paket, dan filesystem.
