# Mengalihkan Output ke File atau Program

Setiap perintah di shell menghasilkan output ke terminal, tetapi administrator jarang membiarkan output tetap di layar. Output perlu disimpan ke file, disaring dengan perintah lain, atau digabungkan dengan laporan. Pelajaran ini membahas redirection dan pipe, dua mekanisme dasar yang dipakai di hampir semua pekerjaan command line RHEL 9.

## Tiga aliran standar

Setiap proses memiliki tiga aliran data. Input standar (stdin, deskriptor 0) adalah sumber data, output standar (stdout, deskriptor 1) adalah hasil normal, dan error standar (stderr, deskriptor 2) adalah pesan kesalahan. Secara default ketiganya terhubung ke terminal. Redirection mengubah tujuan atau sumber salah satu aliran tersebut.

```bash
ls -l /etc > ~/daftar-etc.txt
ls /tidak-ada 2> ~/error.txt
```

Perintah pertama menulis stdout ke `~/daftar-etc.txt`. Perintah kedua menulis pesan error ke `~/error.txt` dan tidak menampilkannya di layar. Tanpa redirection, kedua aliran bercampur di terminal.

## Menimpa dan menambahkan isi file

Tanda `>` mengarahkan stdout ke file dan menimpa isi lama tanpa konfirmasi. Tanda `>>` menambahkan output di akhir file. Shell membuka dan mengosongkan file tujuan sebelum perintah dijalankan, jadi `>` ke file yang sama dengan input dapat menghapus data sebelum perintah membacanya.

```bash
echo "catatan pertama" > ~/latihan.txt
echo "catatan kedua" >> ~/latihan.txt
date >> ~/latihan.txt
cat ~/latihan.txt
```

Contoh output (nilai dapat berbeda):

```text
catatan pertama
catatan kedua
Sun Dec 21 09:15:02 WIB 2026
```

> [!CAUTION]
> `>` menimpa isi file tanpa konfirmasi dan tanpa tempat sampah. Periksa ulang nama file sebelum menjalankannya, terutama saat memakai path absolut atau variabel.

## Memisahkan dan menggabungkan error

Gunakan `2>` untuk menulis stderr ke file terpisah, dan `2>>` untuk menambahkannya. Untuk menggabungkan stderr ke tujuan yang sama dengan stdout, tulis `> file 2>&1` atau gunakan bentuk singkat `&> file`. Urutan penting: `2>&1` harus ditulis setelah redirection stdout.

```bash
find /etc -name "*.conf" > ~/conf.txt 2> ~/conf-error.txt
find /etc -name "*.conf" > ~/gabungan.txt 2>&1
find / -name "hosts" 2>/dev/null
```

`/dev/null` adalah perangkat khusus yang membuang semua data. Mengirim error ke sana berguna saat mencari file sebagai user biasa dan error permission hanya menjadi noise. Jangan membiasakan menyembunyikan error ketika sedang mendiagnosis masalah, karena pesan error sering berisi petunjuk akar masalah.

## Pipe dan tee

Pipe `|` mengirim stdout satu perintah menjadi stdin perintah berikutnya. Rantai pipe menyaring data tanpa file sementara. `tee` membaca stdin lalu menulis ke stdout sekaligus ke file, sehingga hasil tetap terlihat di layar. Opsi `-a` membuat `tee` menambahkan ke file alih-alih menimpanya.

```bash
ls -l /etc | less
grep -i "error" /var/log/messages | tail -n 20
ls /etc | wc -l
echo "baris baru" | tee -a ~/latihan.txt
```

Untuk menulis ke file milik root, jangan memakai `sudo echo ... > /etc/file`. Redirection `>` dibuka oleh shell sebagai user biasa sebelum `sudo` berjalan, sehingga gagal dengan pesan permission denied. Alihkan output ke `sudo tee`.

```bash
echo "192.0.2.21 serverb.lab.example.com" | sudo tee -a /etc/hosts
```

> [!TIP]
> Saat menulis blok teks ke file root, gunakan `sudo tee /etc/... > /dev/null` bersama here-document agar isi tidak tercetak dua kali di layar.

## Here-document

Here-document mengirim beberapa baris teks sebagai stdin sampai menemukan penanda akhir. Kutip penanda (`<<'EOF'`) mencegah shell memperluas variabel dan backtick di dalam teks. Tanpa kutip, `$HOME` diganti nilainya sebelum ditulis.

```bash
cat > ~/latihan/pesan.txt <<'EOF'
Baris pertama
Baris kedua dengan $HOME literal
EOF

sudo tee /etc/motd > /dev/null <<'EOF'
Akses terbatas untuk staf berwenang.
EOF
```

## Checklist

- [ ] Gunakan `>` hanya setelah memastikan file tujuan boleh ditimpa.
- [ ] Pisahkan stdout dan stderr dengan `2>` saat keduanya perlu dibaca terpisah.
- [ ] Gunakan `sudo tee` untuk menulis ke file milik root.
- [ ] Kutip penanda here-document bila teks tidak boleh mengalami ekspansi variabel.
- [ ] Periksa hasil pipe dengan `less` sebelum menyimpulkan isi data.

Pelajaran terkait: [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), dan [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell).
