# Lab: Mengakses Command Line

Lab ini menggabungkan akses lewat konsol, desktop, dan SSH. Anda akan membuktikan bahwa ketiga jalur masuk berfungsi, mencatat identitas sesi, dan menyimpan laporan yang dapat diperiksa orang lain.

## Tujuan

Setelah lab ini, Anda dapat login melalui konsol teks dan SSH, membuka terminal dari desktop, memeriksa prompt dan identitas user, memakai `sudo`, serta menulis laporan berbasis output perintah. Lab memakai `workstation.lab.example.com` dan `servera.lab.example.com`.

## Persiapan

Pastikan kedua VM menyala dan akun `student` memiliki password yang diketahui serta hak `sudo`. Ambil snapshot VM sebelum mulai bila Anda berencana mengubah nama host atau konfigurasi; lab ini sendiri tidak mengubah konfigurasi sistem. Buat direktori kerja di workstation:

```bash
mkdir -p ~/lab-cli
```

## Langkah 1: Pastikan akses SSH ke server

Dari terminal desktop di workstation, hubungi `servera`:

```bash
ssh student@servera.lab.example.com
```

Pada koneksi pertama, ketik `yes` setelah memeriksa fingerprint. Jika diminta password, masukkan password akun `student`. Setelah masuk, catat identitas dan status layanan SSH:

```bash
whoami
hostname
pwd
sudo id
systemctl is-active sshd
```

Contoh output (nilai dapat berbeda):

```text
student
servera.lab.example.com
/home/student
uid=0(root) gid=0(root) groups=0(root)
active
```

Keluarkan diri dari server dengan `exit`.

## Langkah 2: Jalankan perintah jarak jauh tanpa login interaktif

Dari workstation, jalankan satu perintah di server dan simpan hasilnya ke file laporan:

```bash
{
  printf 'Tanggal: %s\n' "$(date -Iseconds)"
  ssh student@servera.lab.example.com 'hostname; uname -r'
} > ~/lab-cli/ssh-remote.txt
cat ~/lab-cli/ssh-remote.txt
```

Pastikan file berisi nama host `servera.lab.example.com` dan versi kernel. Jika SSH meminta password, masukkan saat diminta.

## Langkah 3: Buka terminal dari desktop dan periksa sesi

Buka aplikasi Terminal dari GNOME, atau jalankan `gnome-terminal` dari sesi yang sudah ada. Periksa jenis sesi dan identitas workstation:

```bash
{
  hostname
  echo "Session: $XDG_SESSION_TYPE"
  tty
  pwd
} >> ~/lab-cli/laporan.txt
```

Nilai `tty` harus berupa `/dev/pts/...` dan `Session` bernilai `wayland` atau `x11`.

## Langkah 4: Uji operator dan kode keluar

Di terminal yang sama, uji alur perintah dan catat hasilnya:

```bash
test -f /etc/os-release && echo "os-release ada"
ls /etc/os-release /tidak-ada 2>/dev/null; echo "exit=$?"
ls /etc/os-release /tidak-ada 2>> ~/lab-cli/error.log
cat ~/lab-cli/error.log
```

Baris pertama harus mencetak `os-release ada`, baris kedua `exit=2`, dan file `error.log` memuat pesan untuk `/tidak-ada`.

## Langkah 5: Susun laporan akhir

Gabungkan ringkasan ke `~/lab-cli/laporan.txt` dengan heredoc biasa (tanpa `sudo`):

```bash
cat >> ~/lab-cli/laporan.txt <<'EOF'
Ringkasan Lab Command Line
- SSH ke servera: lihat ssh-remote.txt
- sudo bekerja sebagai root
- Operator &&, ;, dan 2>> diuji
EOF
```

## Kriteria verifikasi

Lab dianggap selesai jika:

- `cat ~/lab-cli/ssh-remote.txt` menampilkan `servera.lab.example.com` dan versi kernel.
- `~/lab-cli/laporan.txt` memuat hostname, jenis sesi, `tty` pseudo-terminal, dan ringkasan langkah.
- `~/lab-cli/error.log` memuat pesan error untuk `/tidak-ada`.
- `sudo id` pada `servera` menampilkan `uid=0(root)`.

Periksa dengan:

```bash
test -s ~/lab-cli/laporan.txt && echo "laporan siap"
cat ~/lab-cli/ssh-remote.txt
grep -q "servera.lab.example.com" ~/lab-cli/ssh-remote.txt && echo "SSH ok"
```

## Pembersihan dan pemulihan

Hapus direktori latihan setelah laporan diperiksa:

```bash
rm -rf -- ~/lab-cli
```

> [!CAUTION]
> `rm -rf -- ~/lab-cli` menghapus seluruh direktori laporan tanpa tempat sampah. Pastikan path sudah benar sebelum menjalankan.

Tidak ada konfigurasi sistem yang diubah. Jika Anda mengubah nama host atau konfigurasi SSH di luar lab ini, pulihkan snapshot VM.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Guided Exercise: Mengakses Command Line dari Desktop](/system-administration/009-guided-exercise-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
