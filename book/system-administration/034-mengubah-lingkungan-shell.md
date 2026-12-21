# Mengubah Lingkungan Shell

Shell menyimpan nilai bernama yang memengaruhi cara perintah dijalankan: lokasi home, daftar direktori pencarian program, bentuk prompt, locale, dan editor default. Nilai ini disebut variabel. Ada yang hanya dikenal shell tempatnya dibuat, ada pula yang diwariskan ke program lain. Pelajaran ini membahas keduanya, cara kerja `PATH`, serta berkas startup yang membuat pengaturan bertahan antar sesi.

## Variabel shell dan variabel lingkungan

Variabel shell hanya berlaku di shell saat ini. Dua jendela terminal atau dua koneksi SSH ke server yang sama adalah dua shell yang terpisah, masing-masing dengan kumpulan nilainya sendiri. Penugasannya memakai `NAMA=nilai`; nama boleh berisi huruf besar atau kecil, angka, dan garis bawah, tetapi tidak boleh diawali angka.

```bash
COUNT=40
first_name=Rani
file1=/tmp/abc
_ID=RH123
```

Gunakan `set` untuk melihat seluruh variabel shell yang sedang aktif. Keluarannya juga memuat fungsi shell yang bisa diabaikan. Menyalurkannya ke `less` membuat daftar panjang lebih mudah dibaca.

```bash
set | less
```

Pembacaan nilai memakai ekspansi variabel dengan tanda `$`. Menulis `echo COUNT` hanya mencetak teks `COUNT`, sedangkan `echo $COUNT` mencetak `40`. Variabel berguna untuk menyimpan path panjang yang dipakai berulang kali.

```bash
file1=/tmp/tmp.z9pXW0HqcC
ls -l $file1
rm $file1
```

Tanda kurung kurawal diperlukan ketika nama variabel bersentuhan dengan karakter lain. Perintah `echo Repeat $COUNTx` mencari variabel `COUNTx` yang tidak ada dan menghasilkan `Repeat` tanpa pesan kesalahan. Penulisan `echo Repeat ${COUNT}x` menghasilkan `Repeat 40x`.

Dengan `export`, variabel shell menjadi variabel lingkungan yang otomatis disalin ke program yang dijalankan dari shell itu. Perintah `env` menampilkan variabel lingkungan, sedangkan `echo "$VAR"` membaca nilainya. Kutiplah variabel saat dipakai agar spasi di dalam nilai tidak memecah argumen.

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

Secara konvensi, variabel yang ditetapkan otomatis oleh shell memakai huruf besar semua. Untuk variabel buatan sendiri, pakai huruf kecil agar tidak bentrok.

## Variabel yang mengatur shell

Beberapa variabel sudah ada sejak Bash mulai berjalan. `HISTFILE` menentukan berkas riwayat, dengan nilai bawaan `~/.bash_history`. `HISTFILESIZE` menentukan berapa banyak perintah yang disimpan. `HISTTIMEFORMAT` mengatur format timestamp pada riwayat dan tidak diset secara bawaan.

```bash
HISTTIMEFORMAT="%F %T "
history
```

Variabel seperti `HISTFILE`, `HISTFILESIZE`, dan `PS1` tidak perlu diekspor karena yang memakainya hanya shell, bukan program child.

```bash
PS1="bash\$ "
PS1="[\u@\h \W]\$ "
```

Variabel seperti `HISTFILE`, `HISTFILESIZE`, dan `PS1` tidak perlu diekspor karena yang memakanya hanya shell, bukan program child.

## Variabel lingkungan untuk program

Lingkungan yang diberikan shell kepada program mencakup direktori kerja, opsi baris perintah, dan nilai variabel lingkungan. Program boleh memakainya untuk mengubah perilaku atau pengaturan bawaan. Variabel shell biasa hanya bisa dipakai shell; variabel lingkungan bisa dipakai shell sekaligus program yang dijalankannya.

```bash
EDITOR=vim
export EDITOR
export EDITOR=nano
```

`HOME` diisi otomatis oleh shell dan dipakai program untuk menentukan tempat menyimpan berkas. `LANG` mengatur encoding dan locale: bahasa keluaran program, karakter set, format tanggal serta angka, dan urutan pengurutan. Nilai `en_US.UTF-8` berarti bahasa Inggris AS dengan UTF-8, sedangkan `fr_FR.UTF-8` memakai bahasa Prancis.

```bash
date
export LANG=fr_FR.UTF-8
date
```

`EDITOR` menentukan editor teks default untuk program baris perintah. Bila tidak diset, banyak program memakai `vi` atau `vim`.

## PATH dan pencarian perintah

`PATH` berisi daftar direktori yang dipisahkan titik dua. Saat Anda mengetik nama perintah, shell memeriksa direktori itu dari kiri ke kanan dan menjalankan berkas executable pertama yang cocok. Pada sistem umum, `ls` ditemukan di `/usr/bin/ls`.

```bash
which ls
type ls
type -a python3
```

Untuk menambahkan direktori lokal seperti `~/bin` pada sesi berjalan:

```bash
mkdir -p ~/bin
export PATH="$PATH:$HOME/bin"
```

Perubahan itu hilang saat sesi berakhir. Jangan menaruh `.` atau direktori yang bisa ditulis user lain di awal `PATH`, karena perintah berbahaya bisa dijalankan tanpa disadari.

## Berkas startup Bash

Bash menjalankan beberapa berkas saat mulai. Skrip yang dibaca bergantung pada jenis shell: interaktif bila user mengetik perintah langsung, non-interaktif bila berupa skrip yang berjalan tanpa campur tangan user; login bila dipanggil saat login lokal lewat terminal atau lewat SSH, non-login bila dipanggil dari sesi yang sudah ada, misalnya membuka terminal dari GNOME.

- Untuk interactive login shell, yang dibaca adalah `/etc/profile` dan `~/.bash_profile`. Keduanya masing-masing menyertakan `/etc/bashrc` dan `~/.bashrc`.
- Untuk interactive non-login shell, yang dibaca hanya `/etc/bashrc` dan `~/.bashrc`.
- Berkas `/etc/profile` dan `/etc/bashrc` berlaku untuk seluruh sistem. Berkas `~/.bash_profile` dan `~/.bashrc` hanya untuk user yang bersangkutan.
- Non-interactive shell menjalankan berkas yang ditentukan variabel `BASH_ENV`. Variabel ini tidak diset secara bawaan.

Taruh pengaturan untuk semua shell interaktif Anda di `~/.bashrc`. Pengaturan yang hanya perlu diterapkan sekali setelah login boleh ditaruh di `~/.bash_profile`.

```bash
cat ~/.bash_profile
cat ~/.bashrc
ls /etc/profile.d/
```

Contoh potongan `~/.bash_profile` yang menetapkan editor:

```text
# .bash_profile

# Ambil alias dan fungsi
if [ -f ~/.bashrc ]; then
        . ~/.bashrc
fi

# Lingkungan dan program startup khusus user
export EDITOR=nano
```

Untuk perubahan yang berlaku bagi semua user, tambahkan berkas berakhiran `.sh` ke `/etc/profile.d/`. Berkas itu dibuat sebagai root.

```bash
echo 'export EDITOR=vim' | sudo tee /etc/profile.d/editor.sh > /dev/null
sudo chmod 0644 /etc/profile.d/editor.sh
```

Setelah mengubah berkas startup, muat ulang isinya di sesi berjalan dengan `source ~/.bashrc` atau `. ~/.bashrc`.

> [!WARNING]
> Jangan menaruh perintah yang mencetak output atau menunggu input di berkas startup shell. Output tambahan dapat merusak sesi SSH non-interaktif, `scp`, dan alat otomasi.

## Alias, fungsi, dan pencabutan

Alias adalah pintasan untuk perintah lain. Simpan alias di `~/.bashrc` agar tersedia di setiap shell interaktif, lalu muat ulang berkasnya. Hindari menimpa perintah penting seperti `rm` dengan alias yang mengubah perilaku secara diam-diam.

```bash
alias ll='ls -lah'
alias hello='echo "Hello, this is a long string."'
alias journalerr='journalctl -p err -b'
source ~/.bashrc
type ll
```

Untuk logika yang menerima argumen, gunakan fungsi shell, misalnya `gv() { grep -rn --include='*.conf' "$1" /etc/; }`, dan letakkan di `~/.bashrc`.

Perintah `unset` menghapus variabel beserta status ekspornya. `export -n` mencabut status ekspor tanpa menghapus variabelnya, sementara `unalias` menghapus alias pada sesi ini.

```bash
unset file1
export -n PS1
unalias ll
```

Rujukan tambahan: halaman manual `bash (1)`, `env (1)`, dan `builtins (1)`.

## Checklist

- [ ] Gunakan `env`, `set`, dan `echo "$VAR"` untuk memeriksa nilai sebelum mengubahnya.
- [ ] Periksa `PATH` dengan `which` atau `type -a` saat perintah menjalankan program yang tidak diharapkan.
- [ ] Bedakan variabel shell, variabel lingkungan, dan variabel yang hanya dipakai shell.
- [ ] Kenali `HISTFILE`, `HISTFILESIZE`, `HISTTIMEFORMAT`, `PS1`, `LANG`, dan `EDITOR`.
- [ ] Simpan alias dan tambahan `PATH` pribadi di `~/.bashrc`.
- [ ] Gunakan `/etc/profile.d/` untuk variabel yang berlaku bagi semua user.
- [ ] Muat ulang berkas startup dengan `source` dan uji di shell baru.

Pelajaran terkait: [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash), [Mengedit File Teks dari Shell](/system-administration/032-mengedit-file-teks-dari-shell), dan [Guided Exercise: Mengubah Lingkungan Shell](/system-administration/035-guided-exercise-mengubah-lingkungan-shell).
