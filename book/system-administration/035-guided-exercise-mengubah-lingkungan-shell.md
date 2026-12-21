# Guided Exercise: Mengubah Lingkungan Shell

Latihan ini memandu Anda menambahkan direktori pribadi ke `PATH`, membuat variabel shell dan variabel lingkungan, mengubah prompt, lalu memastikan semua pengaturan bertahan di shell baru. Anda akan mengubah berkas `~/.bashrc` milik sendiri, jadi tidak diperlukan akses sudo. Pelajari konsepnya di [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat skrip yang dapat dijalankan dari `PATH`, menyimpan pengaturan di `~/.bashrc`, dan menguji hasilnya di shell baru. Mulailah dengan membuat cadangan `~/.bashrc` agar mudah dikembalikan.

```bash
cp -a ~/.bashrc ~/.bashrc.lab06.bak
mkdir -p ~/bin
cd ~
echo "$PATH"
```

## Langkah 1: Membuat skrip di direktori pribadi

Buat skrip `hello` yang mencetak sapaan dan lokasi direktori kerja saat ini. Beri izin eksekusi.

```bash
cat > ~/bin/hello <<'EOF'
#!/bin/bash
echo "Halo dari $USER di $(pwd)"
EOF
chmod 0755 ~/bin/hello
```

Skrip belum dapat dipanggil sebagai `hello` karena `~/bin` belum ada di `PATH`. Uji dengan path lengkap: `~/bin/hello`. Di sini tampak bahwa `$(pwd)` adalah substitusi perintah, sedangkan `$USER` adalah ekspansi variabel.

## Langkah 2: Menambahkan direktori ke PATH secara permanen

Tambahkan baris `export PATH="$PATH:$HOME/bin"` ke akhir `~/.bashrc`, lalu muat ulang berkas tersebut. Gunakan `>>` karena berkas ini milik user Anda sendiri.

```bash
echo 'export PATH="$PATH:$HOME/bin"' >> ~/.bashrc
source ~/.bashrc
echo "$PATH" | tr ':' '\n' | grep "$HOME/bin"
```

Sekarang `hello` bisa dipanggil tanpa path lengkap.

## Langkah 3: Variabel shell dan variabel lingkungan

Variabel shell hanya hidup di sesi ini. Coba tetapkan sebuah nama berkas pendek, lalu gunakan berulang kali:

```bash
file=catatan-sesi.txt
echo "$file"
echo "isi sementara" > "$file"
ls -l "$file"
unset file
echo "$file"
```

Setelah `unset`, variabel tidak lagi menghasilkan nilai. Untuk membuat pengaturan diwariskan ke program child, tandai dengan `export`:

```bash
export EDITOR=vim
echo "$EDITOR"
env | grep '^EDITOR='
```

Bila variabel ingin tetap bertahan setelah login, tambahkan `export EDITOR=vim` ke `~/.bash_profile` atau `~/.bashrc` lalu muat ulang.

## Langkah 4: Mengubah prompt

Variabel `PS1` mengatur tampilan prompt. Nilai yang memuat spasi harus dikutip dan sebaiknya diakhiri spasi. Tambahkan baris berikut ke `~/.bashrc` agar prompt menampilkan jam:

```bash
echo "PS1='[\\u@\\h \\t \\w]\\$ '" >> ~/.bashrc
source ~/.bashrc
```

Prompt berubah menjadi seperti `[rani@server 14:45:05 ~]$`. Uraian kode yang didukung ada pada bagian PROMPTING halaman manual `bash (1)`. Bila pengaturan ingin hilang, hapus baris tersebut atau cabut status ekspornya dengan `export -n PS1`.

## Langkah 5: Menambahkan alias dan mengujinya

Tambahkan alias `ll` untuk `ls -lah` ke `~/.bashrc`, muat ulang, lalu periksa dengan `type`. `type` harus melaporkan bahwa `ll` adalah alias.

```bash
echo "alias ll='ls -lah'" >> ~/.bashrc
source ~/.bashrc
type ll
hello
```

## Langkah 6: Menguji di shell baru

Buka shell interaktif baru untuk memastikan pengaturan terbaca tanpa `source`. Perintah `bash -i` membaca `~/.bashrc`, sehingga hasil yang sama harus muncul.

```bash
bash -i -c 'type ll; command -v hello; echo "$EDITOR"; hello'
```

Jika `hello` ditemukan di `/home/<nama>/bin/hello`, `ll` dilaporkan sebagai alias, dan `EDITOR` berisi `vim`, konfigurasi sudah benar.

## Kriteria verifikasi

```bash
grep -n 'HOME/bin' ~/.bashrc
grep -n "alias ll=" ~/.bashrc
grep -n 'PS1=' ~/.bashrc
command -v hello
type ll
```

Contoh output (nilai dapat berbeda):

```text
$ command -v hello
/home/rani/bin/hello
$ type ll
ll is aliased to `ls -lah'
```

Hasil yang diharapkan: baris konfigurasi ada di `~/.bashrc`, `hello` ditemukan di direktori home user, dan `ll` dikenali sebagai alias.

## Pembersihan dan pemulihan

Kembalikan `~/.bashrc` ke kondisi awal, hapus skrip dan berkas latihan, lalu muat ulang shell. Jika direktori `~/bin` sebelumnya tidak ada, hapus juga direktori kosong tersebut.

```bash
cp -a ~/.bashrc.lab06.bak ~/.bashrc
rm -f ~/.bashrc.lab06.bak ~/bin/hello ~/catatan-sesi.txt
rmdir ~/bin 2>/dev/null || true
source ~/.bashrc
```

> [!TIP]
> Jika `hello` masih ditemukan setelah pembersihan, berarti `~/bin` berada di `PATH` dari konfigurasi lain. Periksa `~/.bash_profile` dan `/etc/profile.d/` sebelum menganggap pembersihan gagal.

Pelajaran terkait: [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell), dan [Lab: Mengelola File Teks](/system-administration/036-lab-mengelola-file-teks).
