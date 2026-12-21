# Mencocokkan Teks dengan Regular Expression

Log, file konfigurasi, dan output perintah adalah data teks yang harus disaring cepat. Regular expression memberi pola untuk menemukan baris, mengambil alamat IP, atau mengganti nilai konfigurasi. Pelajaran ini membahas regex untuk `grep`, `sed`, dan `awk` di RHEL 9 dengan fokus pada pola yang lazim dipakai administrator.

## Regex dibanding glob shell

Glob seperti `*.conf` dipakai shell untuk mencocokkan nama file. Regex bekerja pada isi teks dan memiliki aturan berbeda: `*` dalam regex berarti pengulangan karakter sebelumnya, bukan sembarang karakter. Titik `.` dalam regex cocok dengan satu karakter apa pun, sehingga titik literal harus ditulis `\.`. Kutip tunggal pola regex agar shell tidak menafsirkan `*`, `?`, dan `$`.

## grep dan regex diperluas

`grep` secara default memakai Basic Regular Expression (BRE). Opsi `-E` mengaktifkan Extended Regular Expression (ERE) yang mendukung `+`, `?`, `|`, `{n,m}`, dan pengelompokan `(...)` tanpa backslash:

```bash
grep -E '^(root|admin):' /etc/passwd
grep -Ev '^[[:space:]]*(#|$)' /etc/ssh/sshd_config | head -n 5
```

Contoh output (nilai dapat berbeda):

```text
$ grep -E '^(root|admin):' /etc/passwd
root:x:0:0:root:/root:/bin/bash
admin:x:1000:1000::/home/admin:/bin/bash
```

Opsi lain yang sering dipakai: `-i` mengabaikan huruf besar kecil, `-n` menampilkan nomor baris, `-v` membalik pilihan, `-r` mencari rekursif, `-c` menghitung baris cocok, dan `-o` hanya mencetak bagian yang cocok. Pola alamat IP sederhana untuk mengambil alamat dari log SSH:

```bash
sudo grep -Eo '([0-9]{1,3}\.){3}[0-9]{1,3}' /var/log/secure | sort | uniq -c | sort -nr | head -n 3
```

Contoh output (nilai dapat berbeda):

```text
      7 192.0.2.25
      2 192.0.2.10
```

Pola itu cukup untuk ringkasan cepat, tetapi juga cocok dengan angka di luar 0 sampai 255. Untuk validasi ketat, gunakan pemeriksaan tambahan atau alat khusus.

## sed untuk mencari dan mengganti

`sed` bekerja per baris. Selalu pratinjau dengan `-n` dan `p` sebelum memakai `-i`:

```bash
sed -n -E '/^server=/p' app.conf
sed -i.bak -E 's/^server=dev/server=prod/; s/^debug=true/debug=false/' app.conf
diff -u app.conf.bak app.conf
```

Akhiran `.bak` pada `-i.bak` membuat salinan sebelum perubahan. Di dalam `s///`, `^` menambatkan awal baris, `$` menambatkan akhir, `?` membuat karakter opsional pada ERE, dan `&` mewakili seluruh teks yang cocok. Jika pola mengandung garis miring, pilih delimiter lain seperti `s|/usr/local|/opt|g`. Di RHEL 9, perubahan konfigurasi sistem tetap harus diikuti uji sintaks layanan dan reload, jadi jangan mengedit file aktif tanpa cadangan.

## awk untuk kolom dan ringkasan

`awk` membagi setiap baris menjadi field `$1`, `$2`, dan seterusnya. Opsi `-F:` mengganti pemisah menjadi titik dua:

```bash
awk -F: '$3 >= 1000 {printf "%s (uid %s)\n", $1, $3}' /etc/passwd
awk -F: '$7 ~ /bash$/ {n++} END {print "Akun Bash:", n+0}' /etc/passwd
```

Contoh output (nilai dapat berbeda):

```text
$ awk -F: '$3 >= 1000 {printf "%s (uid %s)\n", $1, $3}' /etc/passwd
admin (uid 1000)
$ awk -F: '$7 ~ /bash$/ {n++} END {print "Akun Bash:", n+0}' /etc/passwd
Akun Bash: 2
```

Pola di antara `/.../` mencocokkan baris, `~` mencocokkan field dengan regex, `BEGIN` dan `END` mengatur aksi sebelum dan sesudah data, serta `n+0` memastikan nilai kosong dicetak sebagai `0`.

> [!CAUTION]
> `sed -i`, `awk` dengan pengalihan ke file yang sama, dan `grep` tidak memiliki konfirmasi. Uji pola pada salinan atau dengan `-n`, lalu simpan cadangan sebelum mengubah file sistem.

## Menguji pola dengan aman

Siapkan file kecil berisi contoh baris, lalu uji pola dengan `grep -E` sebelum memakainya di `sed` atau `awk`. Periksa apakah pola terlalu longgar atau terlalu ketat, dan ingat bahwa `grep` tanpa `-E` memperlakukan `+` serta `?` sebagai karakter literal. Gunakan `LC_ALL=C` bila rentang `[a-z]` harus konsisten di lingkungan dengan locale berbeda.

## Checklist

- [ ] Saya memakai `grep -E` untuk regex diperluas dan mengutip pola dengan kutip tunggal.
- [ ] Saya mempratinjau perubahan `sed` dengan `-n` dan memakai `-i.bak` untuk cadangan.
- [ ] Saya memilih `awk` saat pekerjaan melibatkan kolom atau perhitungan ringkasan.
- [ ] Saya mengingat `.` dan `*` dalam regex berbeda dari glob shell.
- [ ] Saya menguji pola pada data contoh sebelum mengubah file sistem.

Pelajaran terkait: [Guided Exercise: Regular Expression](/system-administration/130-guided-exercise-regular-expression), [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line), dan [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana).
