# Ringkasan

Bab ini mengubah tiga kemampuan shell menjadi kebiasaan kerja. Pertama, skrip Bash membuat urutan perintah bisa dijalankan ulang: diawali shebang, diamankan dengan `set -euo pipefail`, menulis semua variabel dalam kutip, memeriksa argumen, dan memakai exit code yang konsisten. Kedua, loop `for` dan `while` mengulang perintah untuk daftar yang berasal dari baris perintah maupun dari dalam skrip, sementara `if` dan `case` memberi jalan bagi keputusan di tengah jalan. Ketiga, regex dengan `grep` menyaring teks di log dan berkas konfigurasi; `sed -i.bak` mengganti isi dengan cadangan, dan `awk` menghitung serta meringkas field.

Hasil yang baik bukan hanya benar, tetapi juga bisa diperiksa orang lain. Karena itu, uji sintaks dengan `bash -n`, coba dengan data tiruan, dan lihat pratinjau sebelum menjalankan aksi yang mengubah atau menghapus berkas. Simpan skrip pribadi di `~/bin`, pasang yang dipakai bersama di `/usr/local/bin` dengan kepemilikan root, dan bersihkan berkas latihan setelah selesai.

## Checklist

- [ ] Saya dapat membuat dan menjalankan skrip Bash untuk tugas administrasi.
- [ ] Skrip memakai shebang, mode ketat, variabel terkutip, dan validasi argumen.
- [ ] Saya dapat memakai `for` untuk daftar dari baris perintah maupun dari dalam skrip, serta `while`, `if`, dan `case` tanpa jebakan quoting atau `set -e`.
- [ ] Saya dapat menyaring teks di log dan konfigurasi dengan regex serta `grep -E`, mengganti dengan `sed -i.bak`, dan meringkas dengan `awk`.
- [ ] Saya menguji skrip dengan `bash -n` dan data contoh sebelum dipakai sebagai root.
- [ ] Saya membersihkan skrip serta direktori latihan setelah selesai.

Pelajaran terkait: [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), [Mencocokkan Teks dengan Regular Expression](/system-administration/129-mencocokkan-teks-dengan-regular-expression), dan [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda).
