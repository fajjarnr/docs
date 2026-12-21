# Guided Exercise 17: Menulis Skrip Pemeriksaan

Latihan ini memandu Anda membuat skrip Bash yang memeriksa kesehatan dasar RHEL 9: ruang disk, layanan, dan jumlah file log. Setiap pemeriksaan mencetak PASS atau FAIL dan skrip mengembalikan exit code bukan nol jika ada yang gagal. Kerjakan di VM lab.

## Tujuan

Setelah latihan ini Anda dapat menulis skrip dengan `set -euo pipefail`, menghasilkan keluaran PASS/FAIL, memakai ambang batas sebagai argumen, dan menguji skrip dengan `bash -n` serta kondisi yang dikontrol.

## Persiapan

Buat direktori kerja dan file target yang bisa dikendalikan:

```bash
mkdir -p /tmp/cek17/log
printf 'a\n' > /tmp/cek17/log/a.log
printf 'b\n' > /tmp/cek17/log/b.log
```

Pastikan `systemctl` bisa diakses tanpa `sudo` untuk pemeriksaan status. Skrip hanya membaca status, tidak mengubah layanan.

## Langkah 1: kerangka dan argumen

Buat `/usr/local/bin/cek-kesehatan.sh` dengan isi awal:

```bash
#!/bin/bash
set -euo pipefail

usage() { echo "Pakai: $0 [-s SERVICE] [-p PERSEN]"; exit 2; }

service="sshd"
max_persen=80
while getopts ":s:p:" opt; do
  case "$opt" in
    s) service="$OPTARG" ;;
    p) max_persen="$OPTARG" ;;
    *) usage ;;
  esac
done
[[ "$max_persen" =~ ^[0-9]+$ ]] || usage

fail=0
check() {
  local label="$1" status="$2"
  if [[ "$status" == ok ]]; then
    printf 'PASS  %s\n' "$label"
  else
    printf 'FAIL  %s\n' "$label"
    fail=1
  fi
}
```

Jadikan executable dengan `chmod +x /usr/local/bin/cek-kesehatan.sh`. Fungsi `check` hanya menerima status `ok` atau bukan, sehingga semua pemeriksaan punya format keluaran sama.

## Langkah 2: tiga pemeriksaan

Tambahkan pemeriksaan di akhir file sebelum penutup skrip:

```bash
persen=$(df --output=pcent / | tail -1 | tr -dc '0-9')
if (( persen <= max_persen )); then
  check "Disk / terpakai ${persen}% (batas ${max_persen}%)" ok
else
  check "Disk / terpakai ${persen}% (batas ${max_persen}%)" fail
fi

if systemctl is-active --quiet "$service"; then
  check "Layanan $service aktif" ok
else
  check "Layanan $service aktif" fail
fi

jumlah=$(find /tmp/cek17/log -maxdepth 1 -type f -name '*.log' | wc -l)
if (( jumlah >= 2 )); then
  check "Jumlah file log (${jumlah}) minimal 2" ok
else
  check "Jumlah file log (${jumlah}) minimal 2" fail
fi

printf 'Ringkasan: %s\n' "$([[ $fail -eq 0 ]] && echo SEHAT || echo PERIKSA)"
exit "$fail"
```

Simpan file, lalu periksa sintaks dengan `bash -n /usr/local/bin/cek-kesehatan.sh`. Tidak ada keluaran berarti sintaks valid.

> [!TIP]
> Uji dulu dengan kondisi normal, lalu paksa kegagalan lewat ambang atau layanan yang tidak ada. Jangan menunggu sampai skrip dijadwalkan untuk mengetahui apakah penanganan error-nya bekerja.

## Langkah 3: uji kondisi normal dan gagal

Jalankan dengan kondisi yang seharusnya sehat:

```bash
/usr/local/bin/cek-kesehatan.sh; echo "exit=$?"
```

Checkpoint: tiga baris PASS, ringkasan SEHAT, dan `exit=0`. Sekarang uji ambang disk yang mustahil dicapai:

```bash
/usr/local/bin/cek-kesehatan.sh -p 0; echo "exit=$?"
```

Checkpoint: pemeriksaan disk menjadi FAIL, baris lain tetap dinilai, dan `exit=1`. Uji layanan yang tidak ada:

```bash
/usr/local/bin/cek-kesehatan.sh -s layanan-tidak-ada; echo "exit=$?"
```

Checkpoint: FAIL pada layanan, bukan skrip berhenti mendadak. Uji argumen salah:

```bash
/usr/local/bin/cek-kesehatan.sh -x; echo "exit=$?"
```

Checkpoint: usage tercetak dan `exit=2`.

## Langkah 4: kontrol data

Kurangi file log menjadi satu, lalu jalankan ulang:

```bash
rm /tmp/cek17/log/b.log
/usr/local/bin/cek-kesehatan.sh; echo "exit=$?"
```

Checkpoint: pemeriksaan jumlah log FAIL dan exit 1. Kembalikan file kedua bila ingin mengulang, lalu hapus direktori uji `/tmp/cek17` setelah selesai.

## Troubleshooting

Jika skrip berhenti tanpa pesan, kemungkinan `set -e` menghentikan perintah di luar `if`. Perintah yang boleh gagal harus berada dalam `if`, `||`, atau penanganan khusus. Jika `df` menghasilkan spasi yang mengganggu, periksa keluaran `df --output=pcent /` secara langsung. Jika semua pemeriksaan tiba-tiba FAIL, periksa apakah `check` dipanggil dengan nilai `ok` yang benar. Jangan menguji dengan `sudo` penuh sampai yakin skrip tidak melakukan perubahan.

## Contoh output

Hasil eksekusi pada kondisi normal:

Contoh output (nilai dapat berbeda):

```text
$ /usr/local/bin/cek-kesehatan.sh; echo "exit=$?"
PASS  Disk / terpakai 21% (batas 80%)
PASS  Layanan sshd aktif
PASS  Jumlah file log (2) minimal 2
Ringkasan: SEHAT
exit=0
```

Pelajaran terkait: [Scripting Bash untuk Admin](/system-administration/080-scripting-bash-untuk-admin), [Membuat Skrip Admin yang Aman](/system-administration/082-skrip-admin-yang-aman), dan [Lab 17: Skrip Laporan Kesehatan](/system-administration/084-lab-17-otomasi-laporan).
