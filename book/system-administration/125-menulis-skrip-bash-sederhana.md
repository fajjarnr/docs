# Menulis Skrip Bash Sederhana

Pekerjaan administrasi sering berulang: memeriksa ruang disk, menyalin file, atau mencatat status layanan. Mengetik urutan perintah yang sama setiap hari lambat dan rawan salah. Pelajaran ini mengubah urutan perintah menjadi skrip Bash yang dapat dijalankan ulang dan diperiksa hasilnya.

## Kerangka skrip

Skrip Bash adalah file teks berisi perintah yang dijalankan oleh shell. Baris pertama sebaiknya berupa shebang yang menyebut interpreter secara eksplisit, diikuti opsi ketat agar kegagalan tidak diabaikan:

```bash
#!/bin/bash
set -euo pipefail

host=$(hostname -s)
kernel=$(uname -r)
printf 'Host   : %s\n' "$host"
printf 'Kernel : %s\n' "$kernel"
```

Simpan sebagai `info-host.sh`, beri izin eksekusi dengan `chmod +x info-host.sh`, lalu jalankan `./info-host.sh`.

Contoh output (nilai dapat berbeda):

```text
$ ./info-host.sh
Host   : workstation
Kernel : 5.14.0-362.8.1.el9_3.x86_64
```

`set -e` menghentikan skrip saat perintah gagal, `set -u` menganggap variabel yang belum diisi sebagai error, dan `set -o pipefail` membuat pipeline gagal jika salah satu perintahnya gagal. Tanpa opsi ini, skrip dapat terus berjalan setelah `cp` atau `rsync` gagal.

## Variabel dan kutipan

Variabel diberi nilai tanpa spasi di sekitar tanda sama dengan. Gunakan `$(...)` untuk command substitution, bukan backtick, karena lebih mudah dibaca dan dapat bersarang:

```bash
LOG_DIR="${LOG_DIR:-/var/log/latihan}"
stamp=$(date '+%F %T')
printf '%s mulai di %s\n' "$stamp" "$LOG_DIR"
```

`${LOG_DIR:-/var/log/latihan}` memakai nilai default jika variabel kosong atau belum diset. Selalu kutip variabel saat dipakai, misalnya `"$LOG_DIR"`, agar spasi dan karakter khusus tidak memecah argumen. Kutip tunggal menulis teks apa adanya, sedangkan kutip ganda tetap memperluas variabel.

## Argumen dan exit code

Argumen posisi diakses dengan `$1`, `$2`, dan seterusnya. Jumlah argumen ada di `$#`, dan `"$@"` mewakili seluruh argumen dengan kutipan yang benar:

```bash
if [[ $# -lt 1 ]]; then
  echo "Pakai: $0 <nama>" >&2
  exit 2
fi
echo "Halo, $1"
```

Setiap perintah mengembalikan exit code yang dapat dibaca dari `$?`. Nilai `0` berarti sukses, nilai bukan nol berarti gagal. Skrip sebaiknya memakai `exit 0` untuk sukses, `exit 1` untuk kegagalan operasional, dan `exit 2` untuk pemakaian yang salah. Pesan error ditulis ke stderr dengan `>&2` agar tidak tercampur dengan output normal.

## Menyimpan dan menjalankan skrip

Skrip pribadi dapat disimpan di `~/bin` atau direktori kerja. Skrip yang dipakai bersama dan dijalankan root sebaiknya dipasang di `/usr/local/bin` dengan pemilik root dan izin yang tidak dapat ditulis user lain:

```bash
sudo install -m 755 info-host.sh /usr/local/bin/info-host
bash -n /usr/local/bin/info-host
/usr/local/bin/info-host
```

`bash -n` memeriksa sintaks tanpa menjalankan skrip. Tidak ada keluaran berarti sintaks valid. Untuk menulis file milik root, gunakan `sudo tee` atau `install`, bukan `sudo echo ... >`.

## Kesalahan umum

Jangan menulis spasi di sekitar `=` saat memberi nilai variabel. Hindari `for f in $(ls)` karena nama file dengan spasi akan terpecah; gunakan pola glob atau `"$@"`. File yang dibuat di Windows dapat memuat karakter carriage return yang membuat shebang gagal; periksa dengan `file skrip.sh`. Skrip juga tidak boleh bergantung pada direktori kerja saat ini: gunakan path absolut atau variabel yang telah divalidasi.

> [!TIP]
> Uji skrip dengan `bash -n`, jalankan dengan data tiruan, lalu periksa exit code memakai `echo $?`. Jangan menjalankan skrip yang menghapus atau mengubah konfigurasi sebagai root sebelum perilakunya terbukti aman.

## Checklist

- [ ] Skrip dimulai dengan shebang `#!/bin/bash` dan `set -euo pipefail`.
- [ ] Semua variabel dikutip dan command substitution memakai `$(...)`.
- [ ] Argumen divalidasi dan pesan usage ditulis ke stderr dengan exit code 2.
- [ ] Skrip lulus `bash -n` dan diuji dengan data tiruan sebelum dipasang sebagai root.
- [ ] File skrip memiliki izin yang mencegah user lain mengubah isinya.

Pelajaran terkait: [Guided Exercise: Skrip Bash Sederhana](/system-administration/126-guided-exercise-skrip-bash-sederhana), [Loop dan Kondisi dalam Skrip](/system-administration/127-loop-dan-kondisi-dalam-skrip), dan [Lab: Produktivitas Command Line](/system-administration/131-lab-produktivitas-command-line).
