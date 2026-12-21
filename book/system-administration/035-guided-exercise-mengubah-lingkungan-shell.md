# Guided Exercise: Mengubah Lingkungan Shell

Latihan ini memandu Anda menambahkan direktori pribadi ke `PATH`, membuat alias, lalu memastikan keduanya bertahan di shell baru. Anda akan mengubah file `~/.bashrc` milik sendiri, jadi tidak diperlukan akses sudo. Pelajari konsepnya di [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat skrip yang dapat dijalankan dari `PATH`, menyimpan pengaturan di `~/.bashrc`, dan menguji hasilnya. Mulailah dengan membuat cadangan `~/.bashrc` agar mudah dikembalikan.

```bash
cp -a ~/.bashrc ~/.bashrc.lab06.bak
mkdir -p ~/bin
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

Skrip belum dapat dipanggil sebagai `hello` karena `~/bin` belum ada di `PATH`. Uji dengan path lengkap: `~/bin/hello`.

## Langkah 2: Menambahkan direktori ke PATH secara permanen

Tambahkan baris `export PATH="$PATH:$HOME/bin"` ke akhir `~/.bashrc`, lalu muat ulang file tersebut. Gunakan `>>` karena file ini milik user Anda sendiri.

```bash
echo 'export PATH="$PATH:$HOME/bin"' >> ~/.bashrc
source ~/.bashrc
echo "$PATH" | tr ':' '\n' | grep "$HOME/bin"
```

## Langkah 3: Menambahkan alias dan mengujinya

Tambahkan alias `ll` untuk `ls -lah` ke `~/.bashrc`, muat ulang, lalu periksa dengan `type`. `type` harus melaporkan bahwa `ll` adalah alias.

```bash
echo "alias ll='ls -lah'" >> ~/.bashrc
source ~/.bashrc
type ll
hello
```

## Langkah 4: Menguji di shell baru

Buka shell interaktif baru untuk memastikan pengaturan terbaca tanpa `source`. Perintah `bash -i` membaca `~/.bashrc`, sehingga hasil yang sama harus muncul.

```bash
bash -i -c 'type ll; command -v hello; hello'
```

Jika `hello` ditemukan di `/home/<nama>/bin/hello` dan `ll` dilaporkan sebagai alias, konfigurasi sudah benar.

## Kriteria verifikasi

```bash
grep -n 'HOME/bin' ~/.bashrc
grep -n "alias ll=" ~/.bashrc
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

Hasil yang diharapkan: kedua baris konfigurasi ada di `~/.bashrc`, `hello` ditemukan di direktori home user, dan `ll` dikenali sebagai alias.

## Pembersihan dan pemulihan

Kembalikan `~/.bashrc` ke kondisi awal, hapus skrip latihan, lalu muat ulang shell. Jika direktori `~/bin` sebelumnya tidak ada, hapus juga direktori kosong tersebut.

```bash
cp -a ~/.bashrc.lab06.bak ~/.bashrc
rm -f ~/.bashrc.lab06.bak ~/bin/hello
rmdir ~/bin 2>/dev/null || true
source ~/.bashrc
```

> [!TIP]
> Jika `hello` masih ditemukan setelah pembersihan, berarti `~/bin` berada di `PATH` dari konfigurasi lain. Periksa `~/.bash_profile` dan `/etc/profile.d/` sebelum menganggap pembersihan gagal.

Pelajaran terkait: [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), [Mengubah Lingkungan Shell](/system-administration/034-mengubah-lingkungan-shell), dan [Lab: Mengelola File Teks](/system-administration/036-lab-mengelola-file-teks).
