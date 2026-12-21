# Mengalihkan Output ke File atau Program

Sebuah perintah yang berjalan di shell membaca input dan menulis output. Secara bawaan keduanya tersambung ke terminal, tetapi administrator hampir selalu ingin melakukan sesuatu yang lain: menyimpan hasil ke berkas, membuang pesan error, atau meneruskan hasil ke perintah lain. Redirection dan pipeline adalah dua mekanisme untuk itu.

## Kanal standar dan file descriptor

Setiap proses memiliki kanal bernomor yang disebut file descriptor. Semua proses mulai dengan minimal tiga kanal:

| Nomor | Nama kanal | Koneksi bawaan | Pemakaian |
| --- | --- | --- | --- |
| 0 | `stdin` | Keyboard | Hanya dibaca |
| 1 | `stdout` | Terminal | Hanya ditulis |
| 2 | `stderr` | Terminal | Hanya ditulis |
| 3+ | `filename` | Tidak ada | Dibaca, ditulis, atau keduanya |

Nomor yang lebih tinggi dipakai ketika sebuah program membuka koneksi ke berkas lain. I/O redirection mengubah arah kanal ini: proses bisa membaca dari berkas alih-alih keyboard, atau menulis ke berkas alih-alih ke layar. Output juga bisa dibuang supaya tidak muncul dan tidak disimpan.

Deskripsi aliran kanal standar sebelum ada redirection:

```mermaid
flowchart LR
  Keyboard["Keyboard"]
  Proses["Proses"]
  Layar["Layar terminal"]
  BerkasLain["Berkas lain - fd 3 ke atas"]
  Keyboard -->|"stdin fd 0"| Proses
  Proses -->|"stdout fd 1"| Layar
  Proses -->|"stderr fd 2"| Layar
  Proses <-->|"fd 3 ke atas"| BerkasLain
```

```bash
ls -l /etc > ~/daftar-etc.txt
ls /tidak-ada 2> ~/error.txt
```

Perintah pertama menulis stdout ke `~/daftar-etc.txt`. Perintah kedua menulis pesan error ke `~/error.txt` dan tidak menampilkannya di layar. Tanpa redirection, kedua aliran bercampur di terminal.

## Operator redirection output

| Penulisan | Arti |
| --- | --- |
| `> file` | stdout menimpa berkas |
| `>> file` | stdout ditambahkan ke akhir berkas |
| `2> file` | stderr menimpa berkas |
| `2> /dev/null` | stderr dibuang |
| `> file 2>&1` | stdout dan stderr ditulis ke berkas yang sama |
| `&> file` | Bentuk ringkas dari `> file 2>&1` |
| `>> file 2>&1` | stdout dan stderr ditambahkan ke berkas yang sama |
| `&>> file` | Bentuk ringkas dari `>> file 2>&1` |

Jika berkas tujuan belum ada, `>` membuatnya. Jika sudah ada, isinya ditimpa. Shell membuka dan mengosongkan berkas sebelum perintah dijalankan, jadi `>` ke berkas yang sama dengan input dapat menghapus data sebelum perintah sempat membacanya.

Arah aliran untuk tiap operator redirection:

```mermaid
flowchart LR
  Proses["Proses"]
  Layar["Layar terminal"]
  Timpa["> - stdout menimpa berkas"]
  Tambah[">> - stdout ditambahkan"]
  Error["2> - stderr ke berkas"]
  Buang["2> /dev/null - stderr dibuang"]
  Gabung["> berkas 2>&1 - aliran digabung"]
  GabungTambah[">> berkas 2>&1 - digabung dan ditambah"]
  Proses -->|stdout| Layar
  Proses -->|stderr| Layar
  Proses -->|stdout| Timpa
  Proses -->|stdout| Tambah
  Proses -->|stderr| Error
  Proses -->|stderr| Buang
  Proses -->|"keduanya"| Gabung
  Proses -->|"keduanya"| GabungTambah
```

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

Beberapa contoh penggunaan sehari-hari:

```bash
date > /tmp/saved-timestamp
tail -n 100 /var/log/secure > /tmp/last-100-log-secure
cat step1.sh step2.log step3 step4 > /tmp/all-four-steps-in-one
ls -a > my-file-names
echo "new line of information" >> /tmp/many-lines-of-information
find /etc -name passwd 2> /tmp/errors
find /etc -name passwd > /tmp/output 2> /tmp/errors
find /etc -name passwd > /tmp/output 2> /dev/null
find /etc -name passwd &> /tmp/all-message-output
find /etc -name passwd >> /tmp/all-message-output 2>&1
```

> [!CAUTION]
> `>` menimpa isi berkas tanpa konfirmasi dan tanpa tempat sampah. Periksa ulang nama berkas sebelum menjalankannya, terutama saat memakai path absolut atau variabel.

## Urutan redirection itu penting

Perintah berikut mengarahkan stdout ke `output.log`, lalu mengarahkan stderr ke tempat yang sama dengan stdout:

```bash
> output.log 2>&1
```

Jika urutannya dibalik, stderr tetap diarahkan ke tempat bawaan stdout, yaitu terminal, lalu hanya stdout yang dipindahkan ke berkas:

```bash
2>&1 > output.log
```

Karena itu banyak orang lebih memilih operator gabungan `&> output.log` atau `&>> output.log`. Operator `&>>` tersedia di Bash 4 atau RHEL 6 dan setelahnya. Perlu dicatat bahwa `&>` dan `&>>` tidak distandardisasi di shell kompatibel Bourne lainnya, sehingga skrip yang harus portable sebaiknya memakai `> file 2>&1` dan `>> file 2>&1`.

`/dev/null` adalah berkas khusus yang membuang semua data yang dikirim ke sana. Mengirim error ke sana berguna saat mencari berkas sebagai user biasa dan pesan permission hanya menjadi noise. Jangan membiasakan menyembunyikan error ketika sedang mendiagnosis masalah, karena pesan error sering berisi petunjuk akar masalah.

```bash
find /etc -name "*.conf" > ~/conf.txt 2> ~/conf-error.txt
find /etc -name "*.conf" > ~/gabungan.txt 2>&1
find / -name "hosts" 2>/dev/null
```

## Pipeline

Pipeline adalah rangkaian satu atau lebih perintah yang dipisahkan tanda `|`. Tanda itu menyambungkan stdout perintah pertama ke stdin perintah berikutnya. Data mengalir dari satu proses ke proses lain dan diubah oleh setiap perintah yang dilaluinya.

```bash
ls -l /usr/bin | less
ls | wc -l
ls -t | head -n 10 > /tmp/first-ten-changed-files
```

Pipeline dan redirection sama-sama mengatur stdin dan stdout. Perbedaan utamanya: pipeline mengirim stdout dari satu proses ke stdin proses lain, sedangkan redirection mengirim stdout ke berkas atau mengambil stdin dari berkas.

Ketika keduanya digabung, shell menyiapkan seluruh pipeline lebih dulu, baru melakukan redirection. Redirection output di tengah pipeline membuat data masuk ke berkas dan tidak sampai ke perintah berikutnya:

```bash
ls > /tmp/saved-output | less
```

Perintah `less` pada contoh itu tidak menampilkan apa pun.

## tee untuk dua tujuan

Perintah `tee` membaca stdin, lalu menulisnya ke stdout sekaligus ke berkas yang disebut sebagai argumennya. Bayangkan sambungan berbentuk huruf T pada pipa air: satu aliran dibagi ke dua arah. Opsi `-a` membuat `tee` menambahkan ke berkas alih-alih menimpanya.

Aliran pada pipeline dan pada `tee`:

```mermaid
flowchart LR
  Pertama["Perintah pertama"]
  Berikutnya["Perintah berikutnya"]
  Tee["tee"]
  Berkas["Berkas argumen tee"]
  Pertama -->|"stdout ke stdin lewat pipeline"| Berikutnya
  Pertama -->|"stdout masuk tee"| Tee
  Tee -->|stdin| Berikutnya
  Tee -->|"ditulis juga"| Berkas
```

```bash
ls -l | tee /tmp/saved-output | less
ls -t | head -n 10 | tee /tmp/ten-last-changed-files
ls -l | tee -a /tmp/append-files
echo "baris baru" | tee -a ~/latihan.txt
```

Untuk menulis ke berkas milik root, jangan memakai `sudo echo ... > /etc/berkas`. Redirection `>` dibuka oleh shell sebagai user biasa sebelum `sudo` berjalan, sehingga gagal dengan pesan permission denied. Alihkan output ke `sudo tee`:

```bash
echo "192.0.2.21 serverb.lab.example.com" | sudo tee -a /etc/hosts
```

> [!TIP]
> Saat menulis blok teks ke berkas root, gunakan `sudo tee /etc/... > /dev/null` bersama here-document agar isi tidak tercetak dua kali di layar.

Stderr juga bisa dialirkan lewat pipeline, tetapi operator gabungan `&>` dan `&>>` tidak boleh dipakai di sana. Cara yang benar untuk meneruskan kedua aliran adalah `2>&1 |`:

```bash
find / -name passwd 2>&1 | less
```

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

Rujukan tambahan: `info bash` bagian 3.2.3 Pipelines dan 3.6 Redirections, `info coreutils 'tee invocation'` bagian 17.1, serta halaman manual `bash (1)`, `cat (1)`, `head (1)`, `less (1)`, `mail (1)`, `tee (1)`, `tty (1)`, dan `wc (1)`.

## Checklist

- [ ] Gunakan `>` hanya setelah memastikan berkas tujuan boleh ditimpa.
- [ ] Pisahkan stdout dan stderr dengan `2>` saat keduanya perlu dibaca terpisah.
- [ ] Perhatikan urutan `2>&1` terhadap redirection stdout.
- [ ] Gunakan `sudo tee` untuk menulis ke berkas milik root.
- [ ] Kutip penanda here-document bila teks tidak boleh mengalami ekspansi variabel.
- [ ] Periksa hasil pipe dengan `less` sebelum menyimpulkan isi data.

Pelajaran terkait: [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), dan [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell).
