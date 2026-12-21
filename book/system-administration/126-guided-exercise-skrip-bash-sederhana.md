# Guided Exercise: Skrip Bash Sederhana

Latihan ini menyusun skrip yang mengumpulkan identitas sistem ke dalam sebuah file laporan. Skrip menerima satu argumen opsional sebagai label, memakai pengalihan keluaran untuk menulis dan menambah isi file, lalu dipasang ke `/usr/local/bin` supaya bisa dipanggil dari direktori mana pun. Dasar materinya ada di [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana).

## Tujuan dan persiapan

Setelah latihan ini Anda mampu membuat skrip dengan shebang dan mode ketat, memakai variabel serta nilai default, menulis hasil ke file dengan `>` dan `>>`, memeriksa sintaks lewat `bash -n`, dan memasang skrip dengan izin yang benar. Anda memerlukan pengguna biasa dengan akses `sudo`.

```bash
mkdir -p ~/latihan-17/bin
cd ~/latihan-17/bin
```

## Langkah 1: menulis skrip

Buat file `info-sistem.sh` dengan isi berikut:

```bash
cat > info-sistem.sh <<'EOF'
#!/usr/bin/bash
set -euo pipefail

label="${1:-ringkas}"
laporan="$HOME/laporan-sistem.txt"

echo "Laporan : $label" > "$laporan"
echo "Waktu   : $(date '+%F %T')" >> "$laporan"
echo "Host    : $(hostname -s)" >> "$laporan"
echo "Kernel  : $(uname -r)" >> "$laporan"
echo "Uptime  : $(uptime -p)" >> "$laporan"
echo "####################################" >> "$laporan"
echo "PERANGKAT BLOK" >> "$laporan"
lsblk >> "$laporan"
echo "####################################" >> "$laporan"
echo "RUANG FILESYSTEM" >> "$laporan"
df -h >> "$laporan"
EOF
```

Kutip tunggal pada `'EOF'` menahan shell agar tidak memperluas `$(...)` saat file ditulis. Bila memakai `<<EOF` tanpa kutip, perintah di dalamnya langsung dijalankan ketika penulisan berlangsung.

Perhatikan beda kedua operator pengalihan. Tanda `>` pada baris pertama membuat file baru atau menimpa isi lanjutannya, sedangkan `>>` pada baris berikutnya menambah teks di akhir file. Jumlah tanda pagar pada garis pemisah bebas diatur; tanda itu hanya pembatas visual di dalam laporan.

## Langkah 2: menjalankan dan memeriksa sintaks

Jalankan skrip terlebih dahulu lewat interpreter, tanpa bergantung pada bit eksekusi:

```bash
bash info-sistem.sh
cat ~/laporan-sistem.txt
```

Sekarang set izin eksekusi dan periksa sintaksnya:

```bash
chmod a+x info-sistem.sh
bash -n info-sistem.sh && echo "sintaks valid"
ls -l info-sistem.sh
```

Checkpoint: `bash -n` tidak mengeluarkan error, file dapat dieksekusi, dan isi laporan sudah berisi bagian perangkat blok serta ruang filesystem.

Contoh isi laporan (nilai dapat berbeda):

```text
Laporan : ringkas
Waktu   : 2026-12-21 10:15:04
Host    : workstation
Kernel  : 5.14.0-362.8.1.el9_3.x86_64
Uptime  : up 3 hours, 12 minutes
####################################
PERANGKAT BLOK
NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sr0     11:0    1  558K  0 rom
vda    252:0    0   10G  0 disk
├─vda1 252:1    0    1M  0 part
├─vda2 252:2    0  200M  0 part /boot/efi
├─vda3 252:3    0  500M  0 part /boot
└─vda4 252:4    0  9.3G  0 part /
vdb    252:16   0   5G  0 disk
####################################
RUANG FILESYSTEM
Filesystem      Size  Used Avail Use% Mounted on
devtmpfs        844M     0  844M   0% /dev
tmpfs           888M     0  888M   0% /dev/shm
/dev/vda4       9.4G  1.7G  7.7G  18% /
/dev/vda3       495M  161M  335M  33% /boot
```

## Langkah 3: menguji argumen dan exit code

```bash
./info-sistem.sh "Latihan 126"
echo "exit=$?"
head -1 ~/laporan-sistem.txt
```

Checkpoint: tanpa argumen label menjadi `ringkas`; dengan argumen, baris pertama laporan menampilkan `Latihan 126`; exit code bernilai 0.

## Langkah 4: memasang skrip

```bash
sudo install -m 755 info-sistem.sh /usr/local/bin/info-sistem
cd /tmp
/usr/local/bin/info-sistem "Uji dari /tmp"
echo "exit=$?"
```

Checkpoint: skrip dapat dipanggil dengan path absolut dari direktori mana pun dan tetap menghasilkan laporan yang benar. Pemilik file harus root dan pengguna lain tidak boleh menulis ke file itu; periksa dengan `ls -l /usr/local/bin/info-sistem`.

## Kriteria verifikasi

- `bash -n ~/latihan-17/bin/info-sistem.sh` selesai tanpa error.
- `bash info-sistem.sh` menghasilkan file `~/laporan-sistem.txt` tanpa bit eksekusi.
- `info-sistem.sh "Latihan 126"` menuliskan label `Latihan 126` pada baris pertama laporan.
- Isi laporan memuat keluaran `lsblk` dan `df -h` di antara garis pemisah.
- `/usr/local/bin/info-sistem` dimiliki root dengan mode `755` dan dapat dipanggil dari `/tmp`.
- Exit code eksekusi normal adalah 0.

## Pembersihan dan pemulihan

Hapus skrip yang dipasang, file laporan, dan direktori latihan setelah selesai:

```bash
sudo rm -f /usr/local/bin/info-sistem
rm -f ~/laporan-sistem.txt
rm -rf ~/latihan-17
```

> [!CAUTION]
> Pastikan path yang dihapus adalah `~/latihan-17` milik Anda dan bukan direktori home secara keseluruhan.

Pelajaran terkait: [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
