# Guided Exercise: Loop dan Kondisi

Latihan ini memandu Anda membuat skrip yang meninjau daftar file: melewati path yang tidak ada, mengelompokkan file berdasarkan ukuran, menghitung total, dan mengembalikan exit code pemakaian yang salah. Materi terkait ada di [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memakai `for` untuk argumen, `if` untuk menguji keberadaan file, `stat` untuk ukuran, dan `continue` untuk melewati data yang tidak valid. Semua pekerjaan dilakukan di direktori home user biasa; tidak diperlukan `sudo`.

```bash
mkdir -p ~/latihan-17/data
printf 'catatan\n' > ~/latihan-17/data/a.txt
dd if=/dev/zero of=~/latihan-17/data/b.bin bs=1M count=2 status=none
printf 'hapus saya\n' > ~/latihan-17/data/c.tmp
ls -lh ~/latihan-17/data
```

## Langkah 1: menulis skrip tinjau-file.sh

```bash
cat > ~/latihan-17/tinjau-file.sh <<'EOF'
#!/bin/bash
set -euo pipefail

if [[ $# -eq 0 ]]; then
  echo "Pakai: $0 <file> [file ...]" >&2
  exit 2
fi

total=0
besar=0
for f in "$@"; do
  total=$((total + 1))
  if [[ ! -e "$f" ]]; then
    printf 'LEWATI  %s (tidak ada)\n' "$f"
    continue
  fi

  size=$(stat -c %s "$f")
  if (( size > 1048576 )); then
    printf 'BESAR   %s (%s byte)\n' "$f" "$size"
    besar=$((besar + 1))
  else
    printf 'KECIL   %s (%s byte)\n' "$f" "$size"
  fi
done

printf 'Total: %s file, %s besar\n' "$total" "$besar"
EOF
chmod +x ~/latihan-17/tinjau-file.sh
bash -n ~/latihan-17/tinjau-file.sh && echo "sintaks valid"
```

Ambang 1048576 byte setara 1 MiB. `continue` melompat ke argumen berikutnya tanpa menghentikan skrip.

## Langkah 2: menjalankan dengan wildcard dan path tidak ada

```bash
cd ~/latihan-17
./tinjau-file.sh data/* /tidak/ada
echo "exit=$?"
```

Contoh output (ukuran dapat berbeda):

```text
$ ./tinjau-file.sh data/* /tidak/ada
KECIL   data/a.txt (8 byte)
BESAR   data/b.bin (2097152 byte)
KECIL   data/c.tmp (11 byte)
LEWATI  /tidak/ada (tidak ada)
Total: 4 file, 1 besar
exit=0
```

Checkpoint: tiga file nyata dinilai, path yang tidak ada dilewati, total 4 argumen, dan satu file tergolong besar.

## Langkah 3: menguji nama file berspasi dan argumen kosong

```bash
printf 'spasi\n' > "$HOME/latihan-17/data/dua kata.txt"
./tinjau-file.sh "$HOME/latihan-17/data/dua kata.txt"
./tinjau-file.sh; echo "exit=$?"
```

Checkpoint: file dengan spasi diproses sebagai satu argumen dan menghasilkan `KECIL`; tanpa argumen skrip mencetak usage dan `exit=2`. Jika Anda menjalankan `./tinjau-file.sh $HOME/latihan-17/data/dua kata.txt` tanpa kutip, nama akan terpecah dan hasilnya salah.

## Kriteria verifikasi

- `bash -n ~/latihan-17/tinjau-file.sh` selesai tanpa error.
- `./tinjau-file.sh data/* /tidak/ada` menampilkan `BESAR` untuk `b.bin`, `KECIL` untuk file lain, dan `LEWATI` untuk path yang tidak ada.
- Skrip mengembalikan `exit=0` pada pemanggilan normal dan `exit=2` tanpa argumen.
- Argumen berupa path berspasi yang dikutip diproses sebagai satu file.

## Pembersihan dan pemulihan

Tidak ada konfigurasi sistem yang berubah. Hapus direktori latihan setelah selesai:

```bash
rm -rf ~/latihan-17
```

Pelajaran terkait: [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip), [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
