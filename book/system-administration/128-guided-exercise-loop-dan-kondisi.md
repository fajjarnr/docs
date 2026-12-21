# Guided Exercise: Loop dan Kondisi

Latihan ini melatih dua kebiasaan sekaligus. Pertama, menjalankan satu perintah untuk beberapa sasaran memakai `for`, lalu menyimpan loop itu sebagai skrip di `~/bin` yang dapat dipanggil lewat `PATH`. Kedua, meninjau daftar file dengan `if`, `stat`, dan `continue` sambil menjaga exit code tetap bermakna. Materi terkait ada di [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat loop dari daftar di baris perintah, memastikan direktori `bin` pribadi ada di `PATH`, memakai `for` untuk argumen, menguji keberadaan file dengan `if`, mengukur ukuran dengan `stat`, dan melewati data yang tidak valid dengan `continue`. Semua pekerjaan dilakukan di direktori home pengguna biasa; tidak diperlukan `sudo`.

```bash
mkdir -p ~/latihan-17/data ~/bin
printf 'catatan\n' > ~/latihan-17/data/a.txt
dd if=/dev/zero of=~/latihan-17/data/b.bin bs=1M count=2 status=none
printf 'hapus saya\n' > ~/latihan-17/data/c.tmp
ls -lh ~/latihan-17/data
```

## Langkah 1: loop untuk beberapa sasaran

Sebelum menulis skrip, coba jalankan satu perintah untuk tiap nama secara langsung. Di sini perintah yang dijalankan hanya `echo`, jadi latihan tidak memerlukan mesin lain:

```bash
for HOST in host1 host2 host3; do echo "memeriksa $HOST"; done
echo $PATH
```

Checkpoint: tiga baris tercetak, satu untuk tiap nama. Perintah `echo $PATH` menunjukkan apakah `/home/<user>/bin` sudah termasuk di dalamnya. Bila belum, tambahkan baris `export PATH="$HOME/bin:$PATH"` ke `~/.bashrc` dan buka shell baru.

Bila lingkungan menyediakan host yang dapat dijangkau dengan kunci SSH, perintah di dalam loop boleh diganti agar satu perintah dijalankan di tiap mesin:

```bash
for HOST in host1 host2; do ssh "${USER}@${HOST}" hostname; done
```

Sekarang simpan loop yang sama sebagai skrip:

```bash
cat > ~/bin/uji-loop.sh <<'EOF'
#!/usr/bin/bash
for HOST in host1 host2 host3; do
  echo "memeriksa $HOST"
done
exit 0
EOF
chmod +x ~/bin/uji-loop.sh
cd ~
uji-loop.sh
echo "exit=$?"
```

Checkpoint: skrip dapat dipanggil hanya dengan namanya karena `~/bin` ada di `PATH`, mencetak tiga baris, dan mengembalikan `exit=0`. Perintah `exit 0` di akhir menegaskan status berhasil; tanpa argumen, `exit` akan memakai exit code perintah terakhir.

## Langkah 2: menulis skrip tinjau-file.sh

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

Ambang 1048576 byte setara 1 MiB. `continue` melompat ke argumen berikutnya tanpa menghentikan skrip. Perbandingan `[[ $# -eq 0 ]]` memakai operator angka, sedangkan `[[ ! -e "$f" ]]` membalik tes keberadaan path.

## Langkah 3: menjalankan dengan wildcard dan path tidak ada

```bash
cd ~/latihan-17
./tinjau-file.sh data/* /tidak/ada
echo "exit=$?"
```

Contoh keluaran (ukuran dapat berbeda):

```text
$ ./tinjau-file.sh data/* /tidak/ada
KECIL   data/a.txt (8 byte)
BESAR   data/b.bin (2097152 byte)
KECIL   data/c.tmp (11 byte)
LEWATI  /tidak/ada (tidak ada)
Total: 4 file, 1 besar
exit=0
```

Checkpoint: tiga file nyata dinilai, path yang tidak ada dilewati, total empat argumen, dan satu file tergolong besar.

## Langkah 4: menguji nama file berspasi dan argumen kosong

```bash
printf 'spasi\n' > "$HOME/latihan-17/data/dua kata.txt"
./tinjau-file.sh "$HOME/latihan-17/data/dua kata.txt"
./tinjau-file.sh; echo "exit=$?"
```

Checkpoint: file dengan spasi diproses sebagai satu argumen dan menghasilkan `KECIL`; tanpa argumen skrip mencetak usage dan `exit=2`. Bila Anda menjalankan `./tinjau-file.sh $HOME/latihan-17/data/dua kata.txt` tanpa kutip, nama akan terpecah dan hasilnya salah.

## Kriteria verifikasi

- `uji-loop.sh` dapat dipanggil dari home lewat `PATH`, mencetak tiga baris, dan mengembalikan `exit=0`.
- `bash -n ~/latihan-17/tinjau-file.sh` selesai tanpa error.
- `./tinjau-file.sh data/* /tidak/ada` menampilkan `BESAR` untuk `b.bin`, `KECIL` untuk file lain, dan `LEWATI` untuk path yang tidak ada.
- Skrip mengembalikan `exit=0` pada pemanggilan normal dan `exit=2` tanpa argumen.
- Argumen berupa path berspasi yang dikutip diproses sebagai satu file.

## Pembersihan dan pemulihan

Tidak ada konfigurasi sistem yang berubah. Hapus skrip uji dan direktori latihan setelah selesai:

```bash
rm -f ~/bin/uji-loop.sh
rm -rf ~/latihan-17
```

Pelajaran terkait: [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip), [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
