# Mencocokkan Teks dengan Regular Expression

Log, berkas konfigurasi, dan keluaran perintah semuanya adalah teks yang perlu disaring. Regular expression, atau regex, adalah bahasa kecil untuk menyatakan pola teks. Perintah `grep`, `sed`, `vim`, dan `less` memahaminya, begitu pula bahasa pemrograman seperti Perl, Python, dan C meski sintaksnya bisa sedikit berbeda. Pelajaran ini membahas regex yang dipakai di shell dan RHEL 9, lalu memperlihatkan pemakaiannya lewat `grep`, `sed`, dan `awk`.

## Regex bukan glob shell

Glob seperti `*.conf` dipakai shell untuk mencocokkan nama berkas. Regex bekerja pada isi teks dan memakai aturan sendiri. Tanda `*` dalam regex berarti pengulangan item sebelumnya, bukan sembarang nama; titik `.` cocok dengan tepat satu karakter apa pun, sehingga titik literal harus ditulis `\.`. Karena itu, bungkus pola dengan kutip tunggal agar `$`, `*`, dan `{` tidak ditafsirkan shell sebelum sampai ke perintah.

Kedua mekanisme memang memakai metakarakter yang mirip, tetapi tujuannya berbeda. Glob memilih sejumlah nama berkas di baris perintah, sedangkan regex menyatakan pola di dalam string teks, sepora pun kompleksnya, dan didukung oleh banyak alat pengolah teks.

## Pencocokan persis dan jangkar baris

Bentuk regex paling sederhana adalah pencocokan harfiah: karakter harus sama jenis dan urutannya. Misalnya, mencari `api` dalam daftar berikut:

```text
api
air
apik
airmata
senjaApi
apiManis
```

Pola `api` menemukan `api`, `apik`, `senjaApi`, dan `apiManis`, karena pola bisa muncul di awal, tengah, atau akhir baris. Untuk membatasi letaknya, pakai jangkar baris. Tanda `^` hanya cocok di awal baris dan `$` hanya di akhir baris:

```text
^api   -> api, apik, apiManis
api$   -> api
air$   -> air
^api$  -> api
```

`^api$` hanya menerima baris yang berisi tepat `api`, tidak lebih dan tidak kurang.

## BRE dan ERE

Ada dua dialek regex. Pada *basic regular expressions* (BRE), karakter `|`, `+`, `?`, `(`, `)`, `{`, dan `}` baru bersifat khusus bila didahului backslash. Pada *extended regular expressions* (ERE), karakter-karakter itu justru bersifat khusus kecuali didahului backslash. Perintah `grep`, `sed`, dan `vim` memakai BRE secara bawaan; opsi `-E` pada `grep` dan `sed`, serta perintah `less`, memakai ERE.

```bash
grep '^api' daftar.txt          # BRE
grep -E '^(api|air)' daftar.txt # ERE
```

## Wildcard, kelompok, dan pengganda

Titik `.` adalah wildcard yang cocok dengan satu karakter apa pun dalam satu baris. Pola `k.t` menemukan `kit`, `kot`, dan juga `k$t`. Karena wildcard tidak bisa memprediksi karakter apa yang cocok, gunakan tanda kurung siku bila ingin membatasi pilihan: `k[ao]t` hanya menerima `kat` dan `kot`.

Pengganda, atau *multiplier*, berlaku pada item sebelumarnya. Tanda `*` berarti nol atau lebih kali:

```text
k[ao]*t  -> koat, koot
k.*t     -> kit, koat, kut, kt
```

`k.*t` bahkan menerima `kt`, sebab titik-bintang boleh mencocokkan nol karakter di antara `k` dan `t`. Untuk jumlah yang pasti, pakai pengganda eksplisit. Pada BRE ditulis `c.\{2\}t`, yang berarti `c`, dua karakter apa pun, lalu `t`. Dari daftar `cat`, `coat`, `cart`, `convert`, `covert`, `cypher`, pola itu hanya menerima `coat` dan `cart`.

Ringkasan sintaksnya ada di tabel berikut. Kolom pertama untuk BRE, kolom kedua untuk ERE, dan kolom ketiga menjelaskan artinya.

| BRE | ERE | Arti |
| --- | --- | --- |
| `.` | `.` | Titik cocok dengan satu karakter apa pun. |
| `?` | `?` | Item sebelumnya opsional, paling banyak satu kali. |
| `*` | `*` | Item sebelumnya cocok nol kali atau lebih. |
| `+` | `+` | Item sebelumnya cocok satu kali atau lebih. |
| `\{n\}` | `{n}` | Item sebelumnya tepat `n` kali. |
| `\{n,\}` | `{n,}` | Item sebelumnya `n` kali atau lebih. |
| `\{,m\}` | `{,m}` | Item sebelumnya paling banyak `m` kali. |
| `\{n,m\}` | `{n,m}` | Item sebelumnya minimal `n` dan maksimal `m` kali. |
| `[:alnum:]` | `[:alnum:]` | Huruf dan angka, gabungan `[:alpha:]` serta `[:digit:]`. |
| `[:alpha:]` | `[:alpha:]` | Huruf, gabungan `[:lower:]` serta `[:upper:]`. |
| `[:blank:]` | `[:blank:]` | Spasi dan tab. |
| `[:cntrl:]` | `[:cntrl:]` | Karakter kontrol. |
| `[:digit:]` | `[:digit:]` | Angka `0` sampai `9`. |
| `[:graph:]` | `[:graph:]` | Karakter grafis, gabungan `[:alnum:]` serta `[:punct:]`. |
| `[:lower:]` | `[:lower:]` | Huruf kecil. |
| `[:print:]` | `[:print:]` | Karakter yang dapat dicetak, termasuk spasi. |
| `[:punct:]` | `[:punct:]` | Tanda baca. |
| `[:space:]` | `[:space:]` | Spasi, tab, baris baru, dan karakter ruang lainnya. |
| `[:upper:]` | `[:upper:]` | Huruf besar. |
| `[:xdigit:]` | `[:xdigit:]` | Digit heksadesimal `0` sampai `F`, besar maupun kecil. |
| `\b` | `\b` | Cocok dengan string kosong di tepi kata. |
| `\B` | `\B` | Cocok dengan string kosong bukan di tepi kata. |
| `\<` | `\<` | Cocok di awal kata. |
| `\>` | `\>` | Cocok di akhir kata. |
| `\w` | `\w` | Karakter penyusun kata, sinonim `[_[:alnum:]]`. |
| `\W` | `\W` | Bukan karakter penyusun kata, sinonim `[^_[:alnum:]]`. |
| `\s` | `\s` | Karakter ruang, sinonim `[[:space:]]`. |
| `\S` | `\S` | Bukan karakter ruang, sinonim `[^[:space:]]`. |

Dalam locale `C` dengan pengkodean ASCII, `[:alnum:]` setara `[0-9A-Za-z]`, `[:alpha:]` setara `[A-Za-z]`, dan `[:lower:]` mencakup `a` sampai `z`.

## grep pada berkas dan pada output perintah

`grep` menyaring baris yang cocok. Bila pola diberikan untuk beberapa berkas, setiap baris hasil didahului nama berkas dan tanda titik dua:

```console
[user@host ~]$ grep '^server' /etc/app/*.conf
/etc/app/api.conf:server=api
/etc/app/web.conf:server=web
```

`grep` juga bisa membaca keluaran perintah lain lewat pipe:

```console
[root@host ~]# ps aux | grep chrony
chrony     662  0.0  0.1  29440  2468 ?        S    10:56   0:00 /usr/sbin/chronyd
```

Opsi yang sering dipakai:

| Opsi | Fungsi |
| --- | --- |
| `-i` | Pencocokan tidak membedakan huruf besar dan kecil. |
| `-v` | Hanya menampilkan baris yang tidak cocok. |
| `-r` | Mencari secara rekursif di sekumpulan berkas atau direktori. |
| `-A NUMBER` | Menampilkan `NUMBER` baris setelah kecocokan. |
| `-B NUMBER` | Menampilkan `NUMBER` baris sebelum kecocokan. |
| `-e` | Bila dipakai berulang, beberapa pola digabung dengan logika OR. |
| `-E` | Memakai sintaks ERE, bukan BRE. |

Beberapa contoh dari berkas konfigurasi dan log. Pencarian `serverroot` dengan `-i` menemukan variasi huruf dalam `/etc/httpd/conf/httpd.conf`:

```console
[user@host ~]$ grep -i serverroot /etc/httpd/conf/httpd.conf
# with "/", the value of ServerRoot is prepended -- so 'log/access_log'
ServerRoot "/etc/httpd"
```

Bila ingin melihat berkas tanpa baris komentar, `-v` membuang baris yang diawali `#` atau `;`:

```console
[user@host ~]$ grep -v '^[#;]' /etc/systemd/system/multi-user.target.wants/rsyslog.service
[Unit]
Description=System Logging Service
[Service]
Type=notify
ExecStart=/usr/sbin/rsyslogd -n $SYSLOGD_OPTIONS
[Install]
WantedBy=multi-user.target
```

Opsi `-e` mencari beberapa pola sekaligus. Berikut pencarian tiga pola di log autentikasi:

```console
[root@host ~]# grep -e 'pam_unix' -e 'user root' -e 'Accepted publickey' /var/log/secure | less
Mar  4 03:31:41 localhost passwd[6639]: pam_unix(passwd:chauthtok): password changed for root
Mar  4 03:32:34 localhost sshd[15556]: Accepted publickey for devops from 10.30.0.167 port 56472 ssh2: RSA SHA256:M8ikhcEDm2tQ95Z0o7ZvufqEixCFCt+wowZLNzNlBT0
```

Opsi lain yang lazim adalah `-n` untuk nomor baris, `-c` untuk banyaknya baris cocok, dan `-o` untuk mencetak hanya bagian yang cocok.

## Mencari di dalam vim dan less

Pada berkas yang sudah dibuka dengan `vim` atau `less`, tekan `/`, ketik pola, lalu tekan Enter. Tekan `N` atau `n` untuk berpindah ke kecocokan berikutnya, dan `q` untuk keluar dari `less`. Pencarian ini memakai regex, jadi jangkar dan pengganda berlaku juga di sana.

## sed untuk mencari dan mengganti

`sed` bekerja per baris. Pratinjau hasil dengan `-n` dan `p` sebelum memakai `-i`:

```bash
sed -n -E '/^server=/p' app.conf
sed -i.bak -E 's/^server=dev/server=prod/; s/^debug=true/debug=false/' app.conf
diff -u app.conf.bak app.conf
```

Akhiran `.bak` pada `-i.bak` membuat salinan sebelum perubahan diterapkan. Di dalam `s///`, `^` menambatkan awal baris, `$` menambatkan akhir, `?` membuat item opsional pada ERE, dan `&` mewakili seluruh teks yang cocok. Bila pola mengandung garis miring, pilih delimiter lain seperti `s|/usr/local|/opt|g`.

## awk untuk kolom dan ringkasan

`awk` membagi tiap baris menjadi field `$1`, `$2`, dan seterusnya. Opsi `-F:` mengganti pemisah menjadi titik dua:

```bash
awk -F: '$3 >= 1000 {printf "%s (uid %s)\n", $1, $3}' /etc/passwd
awk -F: '$7 ~ /bash$/ {n++} END {print "Akun Bash:", n+0}' /etc/passwd
```

Contoh keluaran (nilai dapat berbeda):

```text
$ awk -F: '$3 >= 1000 {printf "%s (uid %s)\n", $1, $3}' /etc/passwd
admin (uid 1000)
$ awk -F: '$7 ~ /bash$/ {n++} END {print "Akun Bash:", n+0}' /etc/passwd
Akun Bash: 2
```

Pola di antara `/.../` mencocokkan baris, operator `~` mencocokkan field dengan regex, `BEGIN` dan `END` menempatkan aksi sebelum dan sesudah data dibaca, serta `n+0` memastikan nilai kosong dicetak sebagai `0`.

> [!CAUTION]
> `sed -i`, `awk` dengan pengalihan ke berkas yang sama, dan `grep` tidak meminta konfirmasi. Uji pola pada salinan atau dengan `-n`, lalu simpan cadangan sebelum mengubah berkas sistem.

## Menguji pola dengan aman

Siapkan berkas kecil berisi contoh baris, lalu coba pola dengan `grep -E` sebelum memakainya di `sed` atau `awk`. Periksa apakah pola terlalu longgar atau terlalu ketat, dan ingat bahwa `grep` tanpa `-E` memperlakukan `+` serta `?` sebagai karakter literal. Pakai `LC_ALL=C` bila rentang seperti `[a-z]` harus konsisten di lingkungan dengan locale berbeda. Rincian lebih lanjut ada di halaman manual `regex(7)` dan `grep(1)`.

## Checklist

- [ ] Saya membungkus pola dengan kutip tunggal dan membedakan glob nama berkas dari regex isi teks.
- [ ] Saya memakai `^` dan `$` saat letak pola di dalam baris penting.
- [ ] Saya memilih BRE atau ERE sesuai perintah dan mengetahui bahwa `-E` mengaktifkan ERE.
- [ ] Saya memahami `.`, `[...]`, `*`, dan pengganda `{n,m}` serta kelas karakter seperti `[:digit:]`.
- [ ] Saya memakai opsi `grep` yang tepat, termasuk `-v`, `-e`, `-A`, `-B`, dan `-o`.
- [ ] Saya mempratinjau perubahan `sed` dengan `-n` dan memakai `-i.bak` untuk cadangan.
- [ ] Saya menguji pola pada data contoh sebelum mengubah berkas sistem.

Pelajaran terkait: [Guided Exercise: Regular Expression](/system-administration/130-guided-exercise-regular-expression), [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line), dan [Menulis Skrip Bash Sederhana](/system-administration/125-menulis-skrip-bash-sederhana).
