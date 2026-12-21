# Shell dan filesystem Linux

Shell adalah lapisan tempat engineer berbicara dengan kernel: menjalankan perintah, membaca file, memeriksa proses, dan mengotomatiskan pekerjaan. Di server, hampir semua pekerjaan operasional melewati shell. Bab ini membangun kebiasaan dasar: memahami letak file, berpindah dengan yakin, memanipulasi file, membaca izin, mengolah teks dengan pipe, dan menemukan file yang hilang.

## Filesystem Hierarchy Standard

Linux menyusun direktori menurut Filesystem Hierarchy Standard (FHS). Anda tidak wajib menghafalnya, tetapi polanya harus dikenali karena menentukan di mana konfigurasi, data, dan log berada.

- `/` adalah akar seluruh filesystem. Semua path absolut dimulai dari sini.
- `/etc` berisi konfigurasi host, misalnya `/etc/ssh/sshd_config` dan `/etc/fstab`.
- `/var` berisi data yang berubah selama sistem berjalan, terutama `/var/log` dan `/var/lib`.
- `/usr` berisi program dan pustaka yang dipasang oleh paket, termasuk `/usr/bin` dan `/usr/lib`.
- `/home` menyimpan data pengguna biasa, `/root` khusus superuser.
- `/tmp` untuk file sementara, `/opt` untuk aplikasi pihak ketiga, `/srv` untuk data layanan.
- `/proc` dan `/sys` adalah filesystem virtual yang membuka informasi kernel dan perangkat kepada Anda.
- `/dev` berisi node perangkat seperti `/dev/sda` atau `/dev/null`.

Direktori ini ilustrasi, bukan daftar lengkap. Saat ragu, `man hier` menjelaskan standar yang berlaku di distribusi Anda.

## Navigasi dan manipulasi file

Tiga perintah pertama yang harus lancar adalah `pwd`, `ls`, dan `cd`. Path absolut dimulai dengan `/`, sedangkan path relatif dihitung dari direktori kerja saat ini. `~` mengarah ke home pengguna, `-` mengarah ke direktori sebelumnya.

```bash
pwd
ls -la /var/log
cd /etc/ssh && pwd
cd -
mkdir -p /tmp/latihan/{logs,cache}
```

Manipulasi file memakai `cp`, `mv`, `rm`, `touch`, dan `ln`. Dua kebiasaan penting: pakai `mkdir -p` agar aman bila direktori sudah ada, dan jangan pernah menjalankan `rm -rf` pada variabel yang belum Anda pastikan terisi. Perintah seperti `rm -rf "$DIR"/` bisa berbahaya bila `$DIR` kosong.

```bash
cp /etc/hosts /tmp/hosts.backup
mv laporan.txt arsip/
touch selesai.flag
ln -s /var/log/app app-logs
```

`cp` dan `mv` menerima banyak file sekaligus bila tujuan terakhir adalah direktori. `ln -s` membuat symlink, sementara `ln` tanpa `-s` membuat hard link ke inode yang sama.

## Izin file sekilas

`ls -l` menampilkan tipe file, izin, pemilik, grup, ukuran, dan waktu modifikasi. Tiga kelompok izin setelah tipe berkas adalah pemilik, grup, dan lainnya. Huruf `r`, `w`, `x` berarti baca, tulis, eksekusi. Untuk direktori, `x` berarti boleh masuk dan `r` berarti boleh mendaftar isinya.

```bash
ls -l /etc/ssh/sshd_config
# -rw-r--r-- 1 root root 3254 ...
chmod 600 /tmp/rahasia.txt
chmod u+x /tmp/skrip.sh
```

Mode oktal `600` berarti pemilik baca dan tulis, grup dan lainnya tidak punya akses. Bab berikutnya membahas pemilik, grup, dan `chown` lebih dalam.

## Pipe dan alat teks

Ide inti Unix adalah program kecil yang membaca teks dan menulis teks. Pipe `|` menyambungkan keluaran satu program ke masukan program lain. Redirection `>` menimpa file, `>>` menambahkan, `<` membaca dari file, dan `2>` mengalihkan error.

```bash
journalctl -u nginx --no-pager | grep -E 'error|warn' | tail -n 20
sort /tmp/akses.log | uniq -c | sort -nr | head
cut -d: -f1 /etc/passwd | wc -l
ls -la /var/log | tee /tmp/daftar-log.txt | less
```

`grep` menyaring baris, `sort` mengurutkan, `uniq -c` menghitung kemunculan berurutan, `wc -l` menghitung baris, `cut` memilih kolom. `less` lebih aman daripada `cat` untuk file panjang karena tidak membanjiri terminal. `tee` menulis ke file sambil tetap menampilkan ke layar.

Untuk pengolahan yang lebih serius, `awk` mengambil kolom dan menghitung, `sed` mengganti pola, dan `xargs` mengubah baris masukan menjadi argumen perintah. Latihan pipa ini penting karena log server jarang rapi.

## Globbing dan quoting

Shell memperluas pola sebelum perintah dijalankan. `*` cocok dengan nol atau banyak karakter, `?` satu karakter, `[abc]` salah satu dari himpunan, dan `{a,b}` daftar alternatif.

```bash
ls /var/log/*.log
ls /etc/nginx/conf.d/*.conf
cp server.{conf,conf.bak}
```

Kutip melindungi pola dan spasi dari ekspansi shell. Perbedaan `"$VAR"` dan `$VAR` penting: bentuk dalam tanda kutip tetap satu argumen meskipun nilainya mengandung spasi. Biasakan mengutip variabel di skrip.

## Menemukan file

`find` menelusuri direktori dan menguji setiap file. Ia lebih tepat daripada `locate` untuk kondisi yang kompleks dan selalu memakai filesystem terkini.

```bash
find /var/log -type f -name '*.log' -mtime -2
find /srv -type f -size +100M
find /etc -maxdepth 2 -type f -name '*.conf'
find /tmp -type f -mtime +7 -print
```

Gunakan `-print` lebih dulu sebelum `-delete` atau `-exec rm`, agar daftar yang akan dihapus terlihat. `find ... -exec chmod 600 {} +` menjalankan perintah untuk setiap hasil. `grep -r` atau `rg` lebih nyaman untuk mencari isi teks.

## Hal yang sering menjebak

- Spasi di nama file memecah argumen bila tidak dikutip.
- Path relatif bergantung pada direktori kerja, bukan pada lokasi skrip.
- `>` langsung menimpa file tujuan tanpa konfirmasi.
- `less` ditutup dengan `q`, dan terminal yang macet akibat `Ctrl-S` bisa dipulihkan dengan `Ctrl-Q`.

## Evaluasi diri

Pastikan Anda bisa menjelaskan perbedaan `/etc`, `/var/log`, dan `/tmp`, membaca satu baris `ls -l`, menggabungkan `grep` dengan pipe, serta memakai `find` dengan aman. Keterampilan ini dipakai di setiap bab operasi berikutnya.
