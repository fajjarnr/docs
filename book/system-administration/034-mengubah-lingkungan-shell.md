# Mengubah Lingkungan Shell

Shell menyimpan nilai bernama yang memengaruhi cara perintah dijalankan: lokasi home, daftar direktori pencarian program, prompt, locale, dan editor default. Nilai ini disebut variabel lingkungan. Pelajaran ini membahas cara membaca dan mengubahnya, cara kerja `PATH`, serta file startup yang membuat perubahan bertahan antar sesi.

## Variabel shell dan variabel lingkungan

Variabel shell hanya berlaku di shell saat ini, misalnya `nama="Rani"`. Dengan `export`, variabel menjadi variabel lingkungan yang diwarisi proses anak. Perintah `env` menampilkan variabel lingkungan, sedangkan `echo "$NAMA"` membaca nilainya. Selalu kutip variabel saat dipakai.

```bash
echo "$USER"
echo "$HOME"
echo "$PATH"
env | grep -E '^(HOME|USER|PATH)='
```

Contoh output (nilai dapat berbeda):

```text
rani
/home/rani
/usr/local/bin:/usr/bin:/usr/local/sbin:/usr/sbin:/home/rani/.local/bin:/home/rani/bin
HOME=/home/rani
USER=rani
PATH=/usr/local/bin:/usr/bin:/usr/local/sbin:/usr/sbin:/home/rani/.local/bin:/home/rani/bin
```

## PATH dan pencarian perintah

`PATH` adalah daftar direktori yang dicari shell saat Anda mengetik nama perintah, dipisahkan titik dua. Shell memeriksa dari kiri ke kanan dan menjalankan file executable pertama yang ditemukan. Jika perintah tampak menjalankan program yang salah, periksa dengan `which` dan `type`. `type -a` memperlihatkan semua kandidat, termasuk alias dan fungsi shell.

```bash
which ls
type ls
type -a python3
```

Untuk menambahkan direktori lokal seperti `~/bin` ke `PATH` pada sesi saat ini:

```bash
mkdir -p ~/bin
export PATH="$PATH:$HOME/bin"
```

Perubahan itu hilang saat sesi berakhir. Jangan menambahkan `.` atau direktori yang dapat ditulis user lain ke awal `PATH`, karena perintah berbahaya bisa dijalankan tanpa disadari.

## File startup shell

Bash membaca file startup sesuai jenis shell. Login shell membaca `/etc/profile`, lalu semua skrip di `/etc/profile.d/`, kemudian `~/.bash_profile`. Shell interaktif non-login membaca `/etc/bashrc` dan `~/.bashrc`. Pada RHEL 9, `~/.bash_profile` bawaan memuat `~/.bashrc`, sehingga `~/.bashrc` sering menjadi tempat paling praktis untuk alias, fungsi, dan tambahan `PATH` pribadi.

```bash
cat ~/.bash_profile
cat ~/.bashrc
ls /etc/profile.d/
```

Setelah mengubah file startup, muat ulang isinya di sesi berjalan dengan `source ~/.bashrc` atau `. ~/.bashrc`. Perubahan untuk semua user diletakkan sebagai skrip di `/etc/profile.d/` dengan nama berakhiran `.sh` dan pemilik root.

```bash
echo 'export EDITOR=vim' | sudo tee /etc/profile.d/editor.sh > /dev/null
sudo chmod 0644 /etc/profile.d/editor.sh
```

> [!WARNING]
> Jangan menaruh perintah yang mencetak output atau menunggu input di file startup shell. Output tambahan dapat merusak sesi SSH non-interaktif, `scp`, dan alat otomasi.

## Alias dan fungsi

Alias memperpendek perintah interaktif. Simpan alias di `~/.bashrc` agar bertahan, lalu muat ulang file tersebut. Hindari menimpa perintah penting seperti `rm` dengan alias yang mengubah perilaku secara diam-diam.

```bash
alias ll='ls -lah'
alias journalerr='journalctl -p err -b'
source ~/.bashrc
type ll
```

`unalias ll` menghapus alias pada sesi saat ini. Untuk logika yang menerima argumen, gunakan fungsi shell, misalnya `gv() { grep -rn --include='*.conf' "$1" /etc/; }`, dan letakkan di `~/.bashrc`.

## Checklist

- [ ] Gunakan `env` dan `echo "$VAR"` untuk memeriksa nilai variabel sebelum mengubahnya.
- [ ] Periksa `PATH` dengan `which` atau `type -a` saat perintah menjalankan program yang tidak diharapkan.
- [ ] Simpan alias dan tambahan `PATH` pribadi di `~/.bashrc`.
- [ ] Gunakan `/etc/profile.d/` untuk variabel yang berlaku bagi semua user.
- [ ] Muat ulang file startup dengan `source` dan uji di shell baru.

Pelajaran terkait: [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), dan [Guided Exercise: Mengubah Lingkungan Shell](/system-administration/035-guided-exercise-mengubah-lingkungan-shell).
