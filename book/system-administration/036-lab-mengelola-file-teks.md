# Lab: Mengelola File Teks

Anda menerima dua versi file konfigurasi layanan contoh dari rekan tim. Versi baru berisi perubahan nilai yang disengaja, tetapi juga membawa masalah format: akhir baris CRLF, spasi di akhir baris, dan satu kunci duplikat. Lab ini melatih alur kerja administrator: membuat file dengan redirection, mengedit dengan Vim, membandingkan dengan `diff`, merapikan dengan `sed`, dan mencatat hasilnya.

## Tujuan

- Membuat dan mengedit file konfigurasi teks dari shell.
- Membandingkan dua versi file dan memisahkan perubahan isi dari masalah format.
- Merapikan file dengan backup serta memverifikasi hasilnya.
- Menyimpan ringkasan perubahan dalam file teks.

## Persiapan

Gunakan mesin virtual RHEL 9 dengan akun user biasa. Ambil snapshot VM bernama `sebelum-lab-06` sebelum mulai, karena latihan ini membuat dan menghapus file di direktori home. Tidak diperlukan akses sudo.

```bash
mkdir -p ~/lab-06
cd ~/lab-06
```

## Langkah 1: Membuat versi lama konfigurasi

Buat `versi-lama.conf` dengan here-document. File harus memiliki minimal lima pasangan `kunci = nilai`, satu komentar, dan satu baris kosong.

```bash
cat > versi-lama.conf <<'EOF'
# konfigurasi layanan contoh
listen = 8080
server_name = lab01
timeout = 30
debug = true
log_level = info
EOF
cp -a versi-lama.conf versi-lama.conf.bak
```

## Langkah 2: Membuat versi baru dengan masalah format

Salin versi lama, lalu ubah dua nilai dan tambahkan satu kunci baru. Setelah itu masukkan masalah format: spasi di akhir baris, satu baris duplikat, dan akhir baris CRLF.

```bash
cp -a versi-lama.conf versi-baru.conf
sed -i 's/8080/9090/; s/timeout = 30/timeout = 45/' versi-baru.conf
sed -i '/log_level = info/a max_clients = 200' versi-baru.conf
sed -i 's/$/ /' versi-baru.conf
echo "debug = true" >> versi-baru.conf
sed -i 's/$/\r/' versi-baru.conf
file versi-baru.conf
```

Contoh output (nilai dapat berbeda):

```text
versi-baru.conf: ASCII text, with CRLF line terminators
```

## Langkah 3: Mengedit versi baru di Vim

Buka `versi-baru.conf` di Vim. Aktifkan tampilan nomor baris dengan `:set number`, hapus baris duplikat `debug = true` memakai `dd`, lalu simpan dan keluar dengan `:wq`. Jika muncul karakter `^M` di akhir baris, itu tanda CRLF dan akan dibersihkan pada langkah berikutnya.

```bash
vim versi-baru.conf
```

## Langkah 4: Merapikan file dan membuat backup

Buat backup `versi-baru.conf.bak`, lalu hapus CRLF dan spasi di akhir baris dengan `sed -i.bak`. Periksa hasilnya dengan `file`, `grep`, dan `wc -l`.

```bash
cp -a versi-baru.conf versi-baru.conf.bak
sed -i.bak 's/\r$//; s/[[:blank:]]*$//' versi-baru.conf
file versi-baru.conf
grep -n '[[:blank:]]$' versi-baru.conf || echo "Tidak ada spasi akhir"
wc -l versi-baru.conf
```

## Langkah 5: Membandingkan dan mencatat hasil

Bandingkan versi lama dengan versi bersih. Simpan hasil `diff` ke `perbedaan.txt`, lalu tulis ringkasan perubahan ke `catatan.txt` memakai here-document.

```bash
diff -u versi-lama.conf versi-baru.conf > perbedaan.txt
cat perbedaan.txt
cat > catatan.txt <<'EOF'
Perubahan yang disengaja: listen 8080 menjadi 9090, timeout 30 menjadi 45,
dan penambahan max_clients = 200.
Perbaikan format: menghapus CRLF, spasi akhir baris, dan baris duplikat debug.
EOF
```

## Kriteria verifikasi

```bash
diff -u versi-lama.conf versi-baru.conf
grep -n '[[:blank:]]$' versi-baru.conf
file versi-baru.conf
wc -l versi-lama.conf versi-baru.conf
ls -l versi-baru.conf.bak perbedaan.txt catatan.txt
```

Hasil yang diharapkan: `diff -u` hanya menunjukkan perubahan nilai `listen`, `timeout`, dan kunci `max_clients`; `grep` tidak menghasilkan baris; `file` tidak menyebut CRLF; `versi-baru.conf.bak` masih ada dan berisi versi sebelum perapian.

## Pembersihan dan pemulihan

Untuk mengembalikan file ke versi lama, salin backup. Setelah catatan diperiksa, hapus direktori latihan.

> [!CAUTION]
> Pastikan direktori kerja adalah `~/lab-06` sebelum menjalankan `rm -r`; jangan memakai wildcard yang tidak perlu.

```bash
cd ~
rm -r ~/lab-06
```

Pelajaran terkait: [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), dan [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell).
