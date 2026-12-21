# Menulis Skrip Bash Sederhana

Satu perintah di shell biasanya hanya melakukan satu hal. Pekerjaan administrator hampir selalu berupa rangkaian: mengambil informasi, mengolahnya, lalu menulis hasilnya. Skrip Bash menggabungkan rangkaian itu ke dalam satu file yang bisa dijalankan berulang. Pekerjaan yang sama tidak perlu diketik ulang, dan hasilnya menjadi lebih konsisten karena langkahnya selalu identik.

## Apa itu skrip Bash

Skrip Bash adalah file teks berisi daftar perintah yang dapat ditambahi logika untuk mengambil keputusan di tengah jalan. Menulisnya tidak memerlukan editor khusus, tetapi editor seperti `vim` atau `emacs` memahami sintaks Bash dan memberi warna pada token. Pewarnaan itu membantu mendeteksi kesalahan struktural sebelum skrip dijalankan: tanda kutip yang tidak berpasangan, kurung atau kurung kurawal yang terbuka, dan sintaks yang salah.

Skrip yang ditulis dengan rapi layak diperlakukan seperti perintah biasa. Ia bisa dipanggil dari prompt, dipakai bersama skrip lain, atau disisipkan ke dalam alur kerja yang lebih besar. Bagi administrator, manfaat praktisnya adalah kecepatan dan ketelitian saat mengerjakan tugas rutin.

## Shebang memilih interpreter

Baris pertama skrip diawali tanda `#!`, yang dibaca sebagai *she-bang* atau *hash-bang* dari nama dua karakter penyusunnya, *sharp*/*hash* dan *bang*. Tanda ini adalah direktif interpreter: ia memberitahu shell program mana yang memproses baris-baris berikutnya, beserta opsi yang menyertainya.

```bash
#!/usr/bin/bash
```

Bentuk `#!/bin/bash` juga umum dan pada banyak sistem kedua path merujuk ke interpreter yang sama. Yang terpenting adalah path itu benar-benar ada di mesin tempat skrip dijalankan.

## Izin eksekusi dan PATH

Sebuah file belum bisa dipanggil sebagai perintah sebelum memiliki izin eksekusi. Berikan dengan `chmod`; bila hak akses perlu dibatasi untuk pengguna atau grup tertentu, atur kepemilikan atau izinnya dengan `chown` dan `chmod` yang sesuai.

```bash
chmod +x info-host.sh
./info-host.sh
```

Jika skrip disimpan di direktori yang tercantum dalam variabel `PATH`, skrip bisa dipanggil hanya dengan namanya, seperti perintah hasil kompilasi:

```bash
[user@host ~]$ which hello
~/bin/hello
[user@host ~]$ echo $PATH
/home/user/.local/bin:/home/user/bin:/sbin:/bin:/usr/sbin:/usr/bin:/usr/local/sbin:/usr/local/bin
```

`PATH` dibaca dari kiri ke kanan dan shell memakai kecocokan pertama yang ditemukan. Karena itu, jangan memberi nama skrip sama dengan perintah yang sudah ada, supaya tidak menimpa perintah tersebut. Subdirektori `bin` di home memang dipakai untuk skrip pribadi.

Skrip yang tidak ada di `PATH` dipanggil dengan path absolut, yang bisa dicari lokasinya lewat `which`, atau dengan awalan `./` bila ia berada di direktori kerja saat ini. Menjalankan `bash nama-skrip.sh` juga bekerja walau bit eksekusi belum diset, karena yang dibaca adalah isi file oleh interpreter.

## Meng-escape dan mengutip karakter

Beberapa karakter dan kata punya arti khusus bagi Bash. Supaya nilainya dipakai secara harfiah, arti khusus itu harus dihilangkan, atau di-*escape*. Ada tiga cara yang biasa dipakai.

Backslash menghilangkan arti khusus satu karakter yang mengikutinya. Tanda `#` di awal sebuah kata menandai komentar, sehingga perintah berikut tidak menampilkan apa pun. Dengan backslash, tanda itu tampil sebagai teks:

```console
[user@host ~]$ echo # bukan komentar

[user@host ~]$ echo \# bukan komentar
# bukan komentar
```

Untuk banyak karakter sekaligus, tanda kutip tunggal mengambil alih. Kutip tunggal mempertahankan arti harfiah semua yang ada di dalamnya, termasuk tanda `#` di kedua ujung:

```console
[user@host ~]$ echo '# bukan komentar #'
# bukan komentar #
```

Kutip ganda bersifat lebih longgar. Ia menekan *globbing* (pencocokan pola nama file) dan perluasan oleh shell, tetapi tetap mengizinkan substitusi perintah dan variabel. Kutip tunggal, sebaliknya, menekan keduanya. Tanda tanya `?` juga termasuk metakarakter yang perlu dilindungi agar tidak ikut diperluas.

```console
[user@host ~]$ nama=$(hostname -s); echo $nama
workstation
[user@host ~]$ echo "Host: ${nama} sekarang"
Host: workstation sekarang
[user@host ~]$ echo "Tertulis \$nama, tetapi $nama diperluas"
Tertulis $nama, tetapi workstation diperluas
[user@host ~]$ echo 'Tertulis $nama dan $(hostname -s) apa adanya'
Tertulis $nama dan $(hostname -s) apa adanya
[user@host ~]$ echo "\"Halo, dunia\""
"Halo, dunia"
[user@host ~]$ echo '"Halo, dunia"'
"Halo, dunia"
```

Substitusi variabel pada dasarnya mirip substitusi perintah, dan boleh memakai tanda kurung kurawal opsional seperti `${nama}`.

## Variabel dan mode ketat

Penugasan variabel tidak boleh memakai spasi di sekitar tanda sama dengan. Untuk memasukkan keluaran perintah ke variabel, pakai `$(...)` dan bukan backtick; bentuk ini lebih mudah dibaca dan boleh bersarang. Nilai default bisa diberikan dengan `${VAR:-nilai}` bila variabel kosong atau belum diset.

```bash
#!/bin/bash
set -euo pipefail

LOG_DIR="${LOG_DIR:-/var/log/latihan}"
stamp=$(date '+%F %T')
printf '%s mulai di %s\n' "$stamp" "$LOG_DIR"
```

Baris `set -euo pipefail` menggabungkan tiga pengaman. `set -e` menghentikan skrip saat sebuah perintah gagal, `set -u` menjadikan variabel yang belum diisi sebagai error, dan `set -o pipefail` membuat pipeline dianggap gagal apabila salah satu perintah di dalamnya gagal. Tanpa pengaman ini, skrip bisa terus berjalan setelah `cp` atau `rsync` gagal dan meninggalkan hasil yang setengah jadi.

Kutip variabel setiap kali dipakai, misalnya `"$LOG_DIR"`, agar spasi dan karakter khusus tidak memecah argumen.

## Argumen dan exit code

Argumen posisi dibaca dari `$1`, `$2`, dan seterusnya. Banyaknya argumen ada di `$#`, sementara `"$@"` mewakili seluruh argumen dengan kutipan yang benar.

```bash
if [[ $# -lt 1 ]]; then
  echo "Pakai: $0 <nama>" >&2
  exit 2
fi
echo "Halo, $1"
```

Setiap perintah mengembalikan exit code yang bisa dibaca lewat `$?`. Nilai `0` berarti berhasil, nilai lain menandakan kegagalan. Kebiasaan yang baik adalah `exit 0` untuk keberhasilan, `exit 1` untuk kegagalan operasional, dan `exit 2` untuk pemakaian yang salah. Pesan error sebaiknya diarahkan ke standard error dengan `>&2` supaya tidak bercampur dengan keluaran normal.

## Output, error, dan pencatatan

Perintah `echo` menampilkan teks ke standard output (STDOUT), yang secara bawaan adalah layar. Keluaran bisa dialihkan ke file dengan `>` untuk menimpa atau `>>` untuk menambah di akhir. Pesan kesalahan sebaiknya dikirim ke standard error (STDERR), lalu ditangkap terpisah:

```bash
#!/usr/bin/bash

echo "Memulai pemeriksaan"
echo "ERROR: perintah gagal" >&2
```

```console
[user@host ~]$ bash contoh.sh 2> contoh.log
Memulai pemeriksaan
[user@host ~]$ cat contoh.log
ERROR: perintah gagal
```

`echo` juga berguna untuk debugging. Menyisipkan perintah yang menampilkan nilai variabel atau informasi lain di tengah skrip membantu melihat apa yang sebenarnya terjadi saat skrip berjalan.

## Memasang skrip bersama

Skrip pribadi cukup disimpan di `~/bin` atau direktori kerja. Skrip yang dipakai banyak orang dan dijalankan root sebaiknya dipasang di `/usr/local/bin` dengan pemilik root dan izin yang tidak bisa diubah pengguna lain:

```bash
sudo install -m 755 info-host.sh /usr/local/bin/info-host
bash -n /usr/local/bin/info-host
/usr/local/bin/info-host
```

`bash -n` hanya memeriksa sintaks tanpa menjalankan isi skrip; tidak ada keluaran berarti sintaks valid. Untuk menulis file milik root, gunakan `sudo tee` atau `install`, bukan `sudo echo ... >`, karena pengalihan oleh shell tetap berjalan sebagai pengguna biasa.

## Kesalahan umum

Jangan menaruh spasi di sekitar `=` saat memberi nilai variabel. Hindari `for f in $(ls)` karena nama file mengandung spasi akan terpecah; pakai pola glob atau `"$@"`. File yang disunting di Windows bisa membawa karakter *carriage return* yang membuat shebang gagal, dan ini bisa diperiksa dengan `file skrip.sh`. Skrip juga tidak boleh bergantung pada direktori kerja saat ini: pakai path absolut atau variabel yang sudah divalidasi.

> [!TIP]
> Uji skrip dengan `bash -n`, jalankan dengan data tiruan, lalu periksa exit code memakai `echo $?`. Jangan menjalankan sebagai root skrip yang menghapus atau mengubah konfigurasi sebelum perilakunya terbukti aman.

## Checklist

- [ ] Skrip diawali shebang yang menunjuk interpreter Bash yang memang ada.
- [ ] Perintah dijalankan dengan izin eksekusi, atau lewat `bash nama-skrip.sh`, dan nama skrip tidak menimpa perintah di `PATH`.
- [ ] Karakter khusus di-escape atau dikutip sesuai kebutuhan substitusi.
- [ ] Mode ketat `set -euo pipefail` aktif dan variabel dikutip saat dipakai.
- [ ] Argumen divalidasi, pesan error ke STDERR, dan exit code sesuai hasil.
- [ ] Skrip lulus `bash -n` dan diuji dengan data tiruan sebelum dipasang sebagai root.

## Referensi

Man page `echo`(1p), `echo`(1), dan `bash`(1).

Pelajaran terkait: [Guided Exercise: Skrip Bash Sederhana](/system-administration/126-guided-exercise-skrip-bash-sederhana), [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
