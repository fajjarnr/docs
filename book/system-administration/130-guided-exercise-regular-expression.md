# Guided Exercise: Regular Expression

Latihan ini memandu Anda menyaring log dan berkas konfigurasi dengan `grep`, mencari di dalam `less`, mengambil alamat IP, meringkas status dengan `awk`, lalu mengganti nilai memakai `sed` beserta cadangannya. Konsepnya ada di [Mencocokkan Teks dengan Regular Expression](/system-administration/129-mencocokkan-teks-dengan-regular-expression).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menggabungkan beberapa pola dengan `-e`, mencari tanpa mempedulikan huruf besar kecil dengan `-i`, membatasi keluaran lewat pipe dan `head`, mencari di dalam `less`, mengekstrak teks dengan `grep -Eo`, menghitung baris, mengganti teks dengan `sed -i.bak`, dan meringkas field dengan `awk`. Semua berkas dibuat di home pengguna biasa tanpa `sudo`.

```bash
mkdir -p ~/latihan-17/regex
cd ~/latihan-17/regex
cat > app.log <<'EOF'
2026-12-20 08:01:02 INFO 192.0.2.10 request=/index status=200
2026-12-20 08:01:05 ERROR 192.0.2.25 request=/login status=500
2026-12-20 08:01:09 WARN 192.0.2.10 request=/api status=404
2026-12-20 08:02:11 ERROR 192.0.2.25 request=/login status=500
2026-12-20 08:02:15 ERROR 198.51.100.7 request=/admin status=403
2026-12-20 08:03:00 INFO 198.51.100.7 request=/index status=200
EOF
```

## Langkah 1: beberapa pola dan pencarian aba-aba huruf

Opsi `-e` mengizinkan lebih dari satu pola dalam satu perintah; hasilnya adalah gabungan kecocokan:

```bash
grep -e 'ERROR' -e 'WARN' app.log
grep -i 'error' app.log
```

Checkpoint: perintah pertama menampilkan lima baris, sedangkan yang kedua tetap menemukan baris `ERROR` walau hurufnya ditulis kecil pada pola.

Opsi `-e` juga berguna saat menyaring skrip instalasi paket. Perintah berikut mencari baris yang menyebut `user` atau `group` dari hasil kueri skrip paket:

```bash
rpm -q --scripts postfix | grep -e 'user' -e 'group'
```

Bila pola tidak dijangkar dengan `^`, ia boleh muncul di mana saja dalam baris. Tambahkan `head` lewat pipe untuk mengambil beberapa baris pertama saja:

```bash
grep 'ERROR' app.log | head -n 2
```

Checkpoint: dua baris `ERROR` pertama tercetak. Jangkar tidak diperlukan karena kata itu tidak harus berada di awal baris.

## Langkah 2: menghitung baris error dan warning

```bash
grep -cE ' (ERROR|WARN) ' app.log
grep -nE ' (ERROR|WARN) ' app.log
```

Checkpoint: `grep -cE` menghasilkan `4` dan `grep -nE` menampilkan empat baris bernomor. Spasi di kiri dan kanan mencegah kata `ERROR` di dalam pesan lain ikut terhitung.

## Langkah 3: mencari di dalam less

```bash
less app.log
```

Di dalam `less`, tekan `/`, ketik `ERROR`, lalu tekan Enter. Tekan `n` untuk berpindah ke kecocokan berikutnya dan `q` untuk keluar. Perhatikan bahwa pencarian memakai regex, sehingga tanda seperti `^` dan `$` juga berlaku di sini.

## Langkah 4: mencari proses dari output perintah

```bash
ps aux | grep grep
```

Checkpoint: keluaran menampilkan baris proses `grep` itu sendiri. Ini mengingatkan bahwa saat menyaring daftar proses, perintah `grep` yang dipakai untuk mencari ikut muncul dalam hasil; saring lagi bila ingin menghilangkannya.

## Langkah 5: mengekstrak alamat IP dari baris ERROR

```bash
grep -E 'ERROR' app.log | grep -Eo '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort | uniq -c | sort -nr
```

Contoh keluaran (nilai dapat berbeda):

```text
      2 192.0.2.25
      1 198.51.100.7
```

Checkpoint: `192.0.2.25` muncul dua kali dan `198.51.100.7` sekali. Opsi `-o` mencetak hanya bagian yang cocok, sementara `uniq -c` menghitung kemunculannya setelah diurutkan.

## Langkah 6: meringkas status HTTP dengan awk

```bash
awk '{for (i = 1; i <= NF; i++) if ($i ~ /^status=[0-9]{3}$/) c[$i]++} END {for (s in c) print c[s], s}' app.log | sort -k2
```

Contoh keluaran (urutan dapat berbeda tergantung versi):

```text
2 status=200
1 status=403
1 status=404
2 status=500
```

Checkpoint: total hitungan enam, sesuai jumlah baris log. Field yang cocok dengan `^status=[0-9]{3}$` dihitung di array `c`.

## Langkah 7: mengganti konfigurasi dengan sed dan cadangan

```bash
cat > app.conf <<'EOF'
# server=prod
server=dev
port=8080
debug=true
EOF
sed -n -E '/^server=/p' app.conf
sed -i.bak -E 's/^server=dev/server=prod/; s/^debug=true/debug=false/' app.conf
diff -u app.conf.bak app.conf
grep -E '^(server|debug)=' app.conf
```

Checkpoint: `app.conf` memuat `server=prod` dan `debug=false`, sedangkan `app.conf.bak` masih berisi nilai lama. Baris komentar `# server=prod` tidak berubah karena pola ditambatkan ke awal baris.

## Kriteria verifikasi

- `grep -e 'ERROR' -e 'WARN' app.log` menampilkan lima baris dan `grep -i 'error' app.log` tetap menemukan baris `ERROR`.
- `grep 'ERROR' app.log | head -n 2` hanya menampilkan dua baris pertama.
- Pencarian `/ERROR` di dalam `less` berpindah ke kecocokan berikutnya dengan `n` dan keluar dengan `q`.
- Ekstraksi IP menampilkan `192.0.2.25` dua kali dan `198.51.100.7` sekali.
- Ringkasan `awk`: `status=200` dan `status=500` masing-masing dua kali, `status=403` dan `status=404` sekali.
- `diff -u app.conf.bak app.conf` menunjukkan perubahan `server` dan `debug`; cadangan masih ada.

## Pembersihan dan pemulihan

Tidak ada konfigurasi sistem yang berubah. Hapus direktori latihan setelah selesai:

```bash
rm -rf ~/latihan-17/regex
```

Pelajaran terkait: [Mencocokkan Teks dengan Regular Expression](/system-administration/129-mencocokkan-teks-dengan-regular-expression), [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line), dan [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana).
