# Lab: Produktivitas Command Line

Lab ini melatih dua bentuk produktivitas. Bagian A membangun skrip laporan log yang bisa dipanggil ulang untuk direktori berbeda. Bagian B mengumpulkan informasi dari beberapa host memakai satu loop, lalu menuliskan hasilnya ke berkas terpisah. Keduanya menekankan hasil yang dapat diprediksi dan dapat diperiksa operator lain.

## Tujuan

Membuat skrip Bash dengan validasi argumen dan exit code yang benar, memproses banyak berkas log memakai loop, memakai `awk` dan `grep -E` untuk ringkasan, menulis laporan ke berkas tujuan, serta mengulang perintah yang sama ke beberapa host lewat SSH dan menyimpan keluarannya dengan pemisah yang jelas.

## Persiapan

Ambil snapshot VM RHEL 9 sebelum memasang skrip ke `/usr/local/bin`. Siapkan direktori kerja dan dua berkas log contoh:

```bash
mkdir -p ~/lab131/log ~/bin
cat > ~/lab131/log/web.log <<'EOF'
2026-12-20 08:01:02 INFO 192.0.2.10 GET /index 200
2026-12-20 08:01:05 ERROR 192.0.2.25 GET /login 500
2026-12-20 08:01:09 WARN 192.0.2.10 GET /api 404
2026-12-20 08:02:11 ERROR 192.0.2.25 GET /login 500
2026-12-20 08:02:15 INFO 192.0.2.10 GET /index 200
EOF
cat > ~/lab131/log/app.log <<'EOF'
2026-12-20 08:03:00 INFO start workers=4
2026-12-20 08:03:05 WARN queue penuh dari 198.51.100.7
2026-12-20 08:03:10 ERROR koneksi putus ke 198.51.100.7
EOF
```

## Bagian A: skrip laporan log

### Langkah A1: menulis skrip

Buat `~/lab131/laporan-log.sh` dengan isi berikut:

```bash
cat > ~/lab131/laporan-log.sh <<'EOF'
#!/bin/bash
set -euo pipefail

usage() {
  echo "Pakai: $0 <direktori-log> <file-laporan>" >&2
  exit 2
}

[[ $# -eq 2 ]] || usage
log_dir="$1"
out="$2"
[[ -d "$log_dir" ]] || { echo "Direktori tidak ada: $log_dir" >&2; exit 1; }

{
  printf 'Laporan log - %s\n' "$(date '+%F %T')"
  printf 'Sumber: %s\n\n' "$log_dir"
  for f in "$log_dir"/*.log; do
    [[ -e "$f" ]] || continue
    total=$(wc -l < "$f")
    masalah=$(awk '/ (ERROR|WARN) / {n++} END {print n+0}' "$f")
    ip=$( { grep -Eo '([0-9]{1,3}\.){3}[0-9]{1,3}' "$f" || true; } | sort -u | wc -l )
    printf '%-12s total=%-4s error_atau_warn=%-3s ip_unik=%s\n' \
      "$(basename "$f")" "$total" "$masalah" "$ip"
  done
} > "$out"

printf 'Laporan ditulis ke %s\n' "$out"
EOF
chmod +x ~/lab131/laporan-log.sh
bash -n ~/lab131/laporan-log.sh && echo "sintaks valid"
```

Perhatikan `|| true` di dalam pengambilan IP. Bila sebuah berkas tidak memuat alamat IP, `grep` mengembalikan exit `1` dan `pipefail` akan menghentikan skrip walau hasil yang diharapkan adalah nol.

### Langkah A2: memasang dan menjalankan skrip

```bash
sudo install -m 755 ~/lab131/laporan-log.sh /usr/local/bin/laporan-log.sh
cd /tmp
/usr/local/bin/laporan-log.sh ~/lab131/log ~/lab131/laporan.txt
cat ~/lab131/laporan.txt
```

Contoh keluaran (nilai waktu dapat berbeda):

```text
$ cat ~/lab131/laporan.txt
Laporan log - 2026-12-21 10:30:01
Sumber: /home/admin/lab131/log

web.log      total=5    error_atau_warn=3   ip_unik=2
app.log      total=3    error_atau_warn=2   ip_unik=1
```

### Langkah A3: menguji kondisi batas

```bash
/usr/local/bin/laporan-log.sh; echo "exit=$?"
/usr/local/bin/laporan-log.sh /tidak/ada ~/lab131/x.txt; echo "exit=$?"
mkdir -p ~/lab131/kosong
/usr/local/bin/laporan-log.sh ~/lab131/kosong ~/lab131/kosong.txt; echo "exit=$?"
cat ~/lab131/kosong.txt
```

Checkpoint: tanpa argumen menghasilkan usage dan `exit=2`; direktori yang tidak ada menghasilkan `exit=1`; direktori tanpa berkas `.log` menghasilkan `exit=0` dengan laporan yang hanya memuat judul dan sumber.

## Bagian B: mengumpulkan informasi dari beberapa host

Bagian ini mengulang satu rangkaian perintah untuk tiap host. Asumsikan host dapat dijangkau lewat SSH dengan kunci, sehingga tidak perlu kata sandi, dan akun yang dipakai memiliki `sudo` tanpa kata sandi. Bila lingkungan Anda tidak menyediakan host tersebut, jalankan perintah dengan mengganti `ssh ...` menjadi perintah lokal untuk berlatih alur loop dan pengalihan keluaran.

### Langkah B1: membuat skrip di ~/bin

Buat skrip `~/bin/kumpul-host.sh`. Nama variabel dan jumlah tanda pagar bebas dipilih; tanda pagar hanya memisahkan bagian dalam berkas keluaran.

```bash
cat > ~/bin/kumpul-host.sh <<'EOF'
#!/usr/bin/bash
USR='admin'
OUT="$HOME/lab131/output"

for SRV in host1 host2; do
  ssh ${USR}@${SRV} "hostname -f" > ${OUT}-${SRV}
  echo "#####" >> ${OUT}-${SRV}
  ssh ${USR}@${SRV} "lscpu | grep '^CPU'" >> ${OUT}-${SRV}
  echo "#####" >> ${OUT}-${SRV}
  ssh ${USR}@${SRV} "grep -v '^$' /etc/selinux/config | grep -v '^#'" >> ${OUT}-${SRV}
  echo "#####" >> ${OUT}-${SRV}
  ssh ${USR}@${SRV} "sudo grep 'Failed password' /var/log/secure" >> ${OUT}-${SRV}
  echo "#####" >> ${OUT}-${SRV}
done
EOF
chmod a+x ~/bin/kumpul-host.sh
```

Tanda `>` hanya dipakai sekali untuk menulis awal berkas; semua baris berikutnya memakai `>>` agar isi lama tidak tertimpa. Pola `'^CPU'` mengambil baris yang diawali `CPU`, sedangkan dua `grep -v` berurutan membuang baris kosong dan baris komentar dari konfigurasi SELinux.

### Langkah B2: menjalankan dan memeriksa hasil

```bash
echo $PATH
kumpul-host.sh
cat ~/lab131/output-host1
```

Checkpoint: direktori `~/bin` tercantum di `PATH`, skrip dapat dipanggil hanya dengan namanya, dan berkas keluaran memuat empat bagian yang dipisahkan tanda pagar: nama host lengkap, baris `CPU`, konfigurasi SELinux tanpa komentar, serta entri `Failed password`. Ada lebih dari satu cara menulis skrip ini; selama hasilnya sama, perintah boleh dirangkai dengan pipe berbeda.

## Kriteria verifikasi

- `bash -n ~/lab131/laporan-log.sh` selesai tanpa error.
- Skrip terpasang di `/usr/local/bin/laporan-log.sh`, dimiliki root, dan mode `755`.
- Laporan untuk `~/lab131/log` memuat baris `web.log` dengan `total=5`, `error_atau_warn=3`, `ip_unik=2`.
- Laporan memuat baris `app.log` dengan `total=3`, `error_atau_warn=2`, `ip_unik=1`.
- Exit code bernilai 2 untuk argumen kosong, 1 untuk direktori tidak ada, dan 0 untuk direktori kosong.
- `~/bin/kumpul-host.sh` dapat dieksekusi dan dipanggil lewat `PATH`.
- Berkas `output-host1` dan `output-host2` memuat empat bagian yang dipisah tanda pagar.
- Tidak ada file sementara yang tertinggal di direktori kerja.

## Pembersihan dan pemulihan

Hapus skrip dan direktori latihan setelah verifikasi:

```bash
sudo rm -f /usr/local/bin/laporan-log.sh
rm -f ~/bin/kumpul-host.sh ~/lab131/output-host1 ~/lab131/output-host2
rm -rf ~/lab131
```

> [!CAUTION]
> Pastikan `~/lab131` adalah direktori lab milik Anda sebelum menghapusnya dengan `rm -rf`. Jika ragu, kembalikan VM ke snapshot.

Pelajaran terkait: [Mencocokkan Teks dengan Regular Expression](/system-administration/129-mencocokkan-teks-dengan-regular-expression), [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip), dan [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana).
