# Ringkasan

Bab ini melatih tiga alat utama produktivitas command line. Skrip Bash mengubah urutan perintah menjadi alat yang dapat dijalankan ulang: mulai dengan shebang dan `set -euo pipefail`, kutip semua variabel, validasi argumen, dan gunakan exit code yang konsisten. Loop `for`, `while`, serta percabangan `if` dan `case` membuat skrip mampu menangani banyak input dan kondisi gagal. Untuk teks, `grep -E` menyaring dan mengekstrak pola, `sed` mengganti isi file dengan cadangan `-i.bak`, dan `awk` meringkas field atau menghitung data. Kebiasaan terpenting adalah menguji dengan `bash -n`, data tiruan, dan pratinjau sebelum menjalankan aksi yang mengubah atau menghapus file.

## Checklist

- [ ] Skrip memakai shebang, mode ketat, variabel terkutip, dan validasi argumen.
- [ ] Saya dapat memakai `for`, `while`, `if`, dan `case` tanpa jebakan quoting atau `set -e`.
- [ ] Saya dapat menyaring teks dengan `grep -E`, mengganti dengan `sed -i.bak`, dan meringkas dengan `awk`.
- [ ] Saya menguji skrip dengan `bash -n` dan data contoh sebelum dipakai sebagai root.
- [ ] Saya membersihkan skrip serta direktori latihan setelah selesai.

Pelajaran terkait: [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), [Mencocokkan Teks dengan Regular Expression](/system-administration/129-mencocokkan-teks-dengan-regular-expression), dan [Menjadwalkan Job User Tertunda](/system-administration/133-menjadwalkan-job-user-tertunda).
