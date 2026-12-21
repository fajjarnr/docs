# Guided Exercise: Regular Expression

Latihan ini memandu Anda menyaring log dengan `grep -E`, mengambil alamat IP, meringkas status dengan `awk`, dan mengganti konfigurasi memakai `sed` serta cadangannya. Konsepnya ada di [Mencocokkan Teks dengan Regular Expression](/system-administration/129-mencocokkan-teks-dengan-regular-expression).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengekstrak teks dengan `grep -Eo`, menghitung baris, mengganti teks dengan `sed -i.bak`, dan meringkas field dengan `awk`. Semua file dibuat di home user biasa tanpa `sudo`.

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

## Langkah 1: menghitung baris error dan warning

```bash
grep -cE ' (ERROR|WARN) ' app.log
grep -nE ' (ERROR|WARN) ' app.log
```

Checkpoint: `grep -cE` menghasilkan `4` dan `grep -nE` menampilkan empat baris bernomor. Spasi di kiri dan kanan mencegah kata `ERROR` di dalam pesan lain ikut terhitung.

## Langkah 2: mengekstrak alamat IP dari baris ERROR

```bash
grep -E 'ERROR' app.log | grep -Eo '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort | uniq -c | sort -nr
```

Contoh output (nilai dapat berbeda):

```text
      2 192.0.2.25
      1 198.51.100.7
```

Checkpoint: `192.0.2.25` muncul dua kali dan `198.51.100.7` sekali. Opsi `-o` mencetak hanya bagian yang cocok.

## Langkah 3: meringkas status HTTP dengan awk

```bash
awk '{for (i = 1; i <= NF; i++) if ($i ~ /^status=[0-9]{3}$/) c[$i]++} END {for (s in c) print c[s], s}' app.log | sort -k2
```

Contoh output (urutan dapat berbeda tergantung versi):

```text
2 status=200
1 status=403
1 status=404
2 status=500
```

Checkpoint: total hitungan 6, sesuai jumlah baris log. Field yang cocok dengan `^status=[0-9]{3}$` dihitung di array `c`.

## Langkah 4: mengganti konfigurasi dengan sed dan cadangan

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

- `grep -cE ' (ERROR|WARN) ' app.log` menghasilkan `4`.
- Ekstraksi IP menampilkan `192.0.2.25` dua kali dan `198.51.100.7` sekali.
- Ringkasan `awk`: `status=200` dan `status=500` masing-masing dua kali, `status=403` dan `status=404` sekali.
- `diff -u app.conf.bak app.conf` menunjukkan perubahan `server` dan `debug`; cadangan masih ada.

## Pembersihan dan pemulihan

Tidak ada konfigurasi sistem yang berubah. Hapus direktori latihan setelah selesai:

```bash
rm -rf ~/latihan-17/regex
```

Pelajaran terkait: [Mencocokkan Teks dengan Regular Expression](/system-administration/129-mencocokkan-teks-dengan-regular-expression), [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line), dan [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana).
