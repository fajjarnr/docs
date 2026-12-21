# Lab: Mengelola File dari Command Line

Lab ini mensimulasikan penyiapan direktori konfigurasi untuk audit internal: menyalin file, membuat hard link dan symlink, memindahkan serta menghapus file, mencari teks, lalu menulis laporan ringkas. Semua perubahan berada di `/srv/lab120`.

## Tujuan

Membuat serta menyalin file, membedakan hard link dan symlink, memindahkan dan menghapus file dengan aman, menyaring teks dengan `grep`, dan menyusun laporan.

## Persiapan

Kerjakan di VM RHEL 9 dengan akses `sudo`. Ambil snapshot VM sebelum mulai karena lab membuat direktori baru di `/srv`. Pastikan `/srv/lab120` belum ada:

```bash
ls -ld /srv/lab120 2>/dev/null && echo "PERHATIAN: sudah ada" || echo "bersih"
```

Jika direktori sudah ada, periksa isinya dan jangan menghapusnya sebelum yakin itu milik lab lama.

## Langkah 1: menyalin file konfigurasi

Buat direktori kerja dan salin semua file `.conf` tingkat pertama dari `/etc`:

```bash
sudo mkdir -p /srv/lab120/config
sudo find /etc -maxdepth 1 -type f -name '*.conf' -exec cp -p {} /srv/lab120/config/ \;
ls /srv/lab120/config | wc -l
sudo find /etc -maxdepth 1 -type f -name '*.conf' | wc -l
```

Kedua angka harus sama. Opsi `-maxdepth 1` membatasi pencarian ke `/etc` saja, sedangkan `-type f` memastikan direktori tidak ikut tersalin.

## Langkah 2: hard link dan symlink

Buat file catatan, lalu buat satu hard link dan satu symlink ke file tersebut:

```bash
printf '%s\n' "Catatan review bab 4" "Baris kedua" | sudo tee /srv/lab120/catatan.txt > /dev/null
sudo ln /srv/lab120/catatan.txt /srv/lab120/catatan-hard.txt
sudo ln -s /srv/lab120/catatan.txt /srv/lab120/catatan-soft.txt
ls -li /srv/lab120/catatan*.txt
```

Contoh output (nilai dapat berbeda):

```text
$ ls -li /srv/lab120/catatan*.txt
273410 -rw-r--r--. 2 root root 31 Dec 21 10:02 /srv/lab120/catatan-hard.txt
273410 -rw-r--r--. 2 root root 31 Dec 21 10:02 /srv/lab120/catatan.txt
273412 lrwxrwxrwx. 1 root root 24 Dec 21 10:02 /srv/lab120/catatan-soft.txt -> /srv/lab120/catatan.txt
```

Hard link berbagi inode yang sama dengan `catatan.txt` dan jumlah link menjadi 2, sedangkan symlink memiliki inode sendiri dan menunjuk path tujuan.

## Langkah 3: memindahkan dan menghapus file

Buat tiga file uji, pindahkan salah satunya, lalu hapus satu file:

```bash
sudo touch /srv/lab120/data-{a,b,c}.tmp
sudo mv /srv/lab120/data-a.tmp /srv/lab120/arsip-1.tmp
sudo rm /srv/lab120/data-b.tmp
ls /srv/lab120
```

> [!WARNING]
> `rm` menghapus file tanpa tempat sampah. Pastikan path yang ditulis benar dan jangan memakai wildcard lebar seperti `rm -f /srv/lab120/*` saat masih ada file yang ingin dipertahankan.

## Langkah 4: mencari isi teks

Buat file data berisi tiga baris akun, lalu hitung akun yang memakai shell Bash:

```bash
printf '%s\n' \
  'root:x:0:0:root:/root:/bin/bash' \
  'admin:x:1000:1000::/home/admin:/bin/bash' \
  'svc:x:999:999::/srv/svc:/sbin/nologin' | sudo tee /srv/lab120/users.txt > /dev/null
grep -c '/bin/bash$' /srv/lab120/users.txt
grep -v 'nologin' /srv/lab120/users.txt
```

Checkpoint: `grep -c` menghasilkan `2`, dan `grep -v` hanya menampilkan baris `root` serta `admin`.

## Langkah 5: menulis laporan

Susun laporan berisi jumlah file, tiga file dengan baris terbanyak, dan jumlah akun Bash:

```bash
{
  echo "Jumlah file .conf: $(ls /srv/lab120/config | wc -l)"
  echo "File dengan baris terbanyak:"
  wc -l /srv/lab120/config/*.conf | sort -nr | head -n 4
  echo "Akun dengan shell Bash: $(grep -c '/bin/bash$' /srv/lab120/users.txt)"
} | sudo tee /srv/lab120/laporan.txt
```

## Kriteria verifikasi

```bash
ls -l /srv/lab120
stat -c '%h %n' /srv/lab120/catatan.txt /srv/lab120/catatan-hard.txt
readlink /srv/lab120/catatan-soft.txt
cat /srv/lab120/laporan.txt
```

Hasil yang diharapkan: `config` berisi file `.conf`, jumlah link kedua file catatan sama-sama 2, `readlink` menampilkan `catatan.txt`, `data-b.tmp` tidak ada, `arsip-1.tmp` ada, dan laporan memuat ketiga bagian.

## Pembersihan dan pemulihan

Hapus direktori lab setelah verifikasi selesai atau kembalikan VM ke snapshot:

```bash
sudo rm -rf /srv/lab120
```

> [!CAUTION]
> Periksa ulang bahwa path adalah `/srv/lab120` sebelum menjalankan `rm -rf`. Salah ketik direktori dapat menghapus data lain di `/srv`.

Pelajaran terkait: [Mengelola File dengan Alat Command Line](/system-administration/018-mengelola-file-dengan-alat-command-line), [Membuat Link Antar File](/system-administration/020-membuat-link-antar-file), dan [Mencocokkan Nama File dengan Ekspansi Shell](/system-administration/022-mencocokkan-nama-file-dengan-ekspansi-shell).
