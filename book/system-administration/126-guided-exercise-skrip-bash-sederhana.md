# Guided Exercise: Skrip Bash Sederhana

Latihan ini memandu Anda membuat skrip pelaporan identitas sistem, menerima satu argumen opsional sebagai label laporan, lalu memasangnya ke `/usr/local/bin` agar dapat dipanggil dari direktori mana pun. Materi dasarnya ada di [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menulis skrip dengan shebang dan mode ketat, memakai variabel serta argumen default, memeriksa sintaks dengan `bash -n`, dan memasang skrip dengan izin yang benar. Anda memerlukan user biasa dengan akses `sudo`.

```bash
mkdir -p ~/latihan-17/bin
cd ~/latihan-17/bin
```

## Langkah 1: menulis skrip

Buat file `info-sistem.sh` dengan isi berikut:

```bash
cat > info-sistem.sh <<'EOF'
#!/bin/bash
set -euo pipefail

label="${1:-ringkas}"
host=$(hostname -s)
kernel=$(uname -r)
waktu=$(date '+%F %T')

printf 'Laporan : %s\n' "$label"
printf 'Waktu   : %s\n' "$waktu"
printf 'Host    : %s\n' "$host"
printf 'Kernel  : %s\n' "$kernel"
printf 'Uptime  : %s\n' "$(uptime -p)"
EOF
```

Tanda kutip pada `'EOF'` mencegah shell memperluas `$(...)` saat file dibuat. Jika Anda memakai `<<EOF` tanpa kutip, perintah di dalam skrip akan langsung dijalankan saat penulisan.

## Langkah 2: memeriksa sintaks dan izin

```bash
chmod +x info-sistem.sh
bash -n info-sistem.sh && echo "sintaks valid"
ls -l info-sistem.sh
```

Checkpoint: `bash -n` tidak mengeluarkan error dan file dapat dieksekusi pemiliknya.

## Langkah 3: menguji argumen dan exit code

```bash
./info-sistem.sh
./info-sistem.sh "Latihan 126"
echo "exit=$?"
```

Contoh output (nilai dapat berbeda):

```text
$ ./info-sistem.sh "Latihan 126"
Laporan : Latihan 126
Waktu   : 2026-12-21 10:15:04
Host    : workstation
Kernel  : 5.14.0-362.8.1.el9_3.x86_64
Uptime  : up 3 hours, 12 minutes
exit=0
```

Checkpoint: tanpa argumen, label menjadi `ringkas`; dengan argumen, label mengikuti teks yang diberikan; exit code bernilai 0.

## Langkah 4: memasang skrip

```bash
sudo install -m 755 info-sistem.sh /usr/local/bin/info-sistem
cd /tmp
/usr/local/bin/info-sistem "Uji dari /tmp"
echo "exit=$?"
```

Checkpoint: skrip dapat dijalankan dengan path absolut dari direktori mana pun dan tetap menampilkan data yang benar. Pemilik file harus root dan user lain tidak boleh dapat menulis ke file tersebut (`ls -l /usr/local/bin/info-sistem`).

## Kriteria verifikasi

- `bash -n ~/latihan-17/bin/info-sistem.sh` selesai tanpa error.
- `~/latihan-17/bin/info-sistem.sh` menampilkan host, kernel, waktu, dan uptime.
- `info-sistem.sh "Latihan 126"` menampilkan label `Latihan 126`.
- `/usr/local/bin/info-sistem` dimiliki root dengan mode `755` dan dapat dipanggil dari `/tmp`.
- Exit code eksekusi normal adalah 0.

## Pembersihan dan pemulihan

Hapus skrip yang dipasang dan direktori latihan setelah selesai:

```bash
sudo rm -f /usr/local/bin/info-sistem
rm -rf ~/latihan-17
```

> [!CAUTION]
> Pastikan path yang dihapus adalah `~/latihan-17` milik Anda dan bukan direktori home secara keseluruhan.

Pelajaran terkait: [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
