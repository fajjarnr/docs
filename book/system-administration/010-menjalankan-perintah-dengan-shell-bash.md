# Menjalankan Perintah dengan Shell Bash

Shell adalah lapisan yang membaca perintah Anda, menafsirkan sintaksnya, lalu menjalankan program yang diminta. RHEL 9 memakai Bash sebagai shell default. Pelajaran ini membahas sintaks perintah, kutipan, completion, riwayat, operator, dan kode keluar yang membuat pekerjaan di terminal lebih cepat dan aman.

## Sintaks perintah dan opsi

Format umum perintah adalah nama perintah, opsi, lalu argumen:

```bash
ls -l /var/log
dnf --assumeyes update
```

Opsi pendek ditulis dengan satu tanda hubung (`-l`), opsi panjang dengan dua (`--assumeyes`). Banyak perintah menerima gabungan opsi pendek seperti `ls -lh`. Opsi panjang lebih jelas dibaca saat menulis dokumentasi atau skrip. Gunakan `man <perintah>` atau `<perintah> --help` bila lupa nama opsi.

## Kutipan dan variabel

Kutipan menentukan apakah shell menafsirkan isi string:

```bash
echo 'nilai $HOME tidak diperluas'
echo "nilai $HOME diperluas"
nama="laporan akhir.txt"
touch "$nama"
```

Kutip tunggal membuat semuanya literal. Kutip ganda tetap memperluas variabel seperti `$HOME`. Backslash melindungi satu karakter, misalnya spasi pada nama file. Selalu kutip variabel dan nama file yang mungkin berisi spasi:

```bash
cat "$nama"
```

Untuk menyimpan output perintah dalam variabel, gunakan command substitution bentuk `$(...)`:

```bash
tanggal=$(date +%F)
printf 'Hari ini %s\n' "$tanggal"
```

## Completion dan riwayat

Tekan Tab untuk melengkapi nama perintah, path, atau argumen. Tekan Tab dua kali untuk melihat daftar pilihan bila ambigu. Bash juga menyimpan riwayat perintah:

```bash
history
history | tail -20
```

Tekan `Ctrl+R` lalu ketik sebagian perintah untuk mencari riwayat secara interaktif. Periksa perintah yang ditemukan sebelum menjalankannya, terutama perintah destruktif seperti `rm` atau `dd`. Tekan `Ctrl+C` untuk membatalkan baris yang sedang diketik atau menghentikan proses di foreground.

## Operator, pipa, dan pengalihan

Bash menyediakan operator untuk menggabungkan perintah:

- `;` menjalankan perintah berikutnya apa pun hasil sebelumnya.
- `&&` melanjutkan hanya jika perintah kiri berhasil.
- `||` melanjutkan hanya jika perintah kiri gagal.
- `|` mengirim stdout perintah kiri ke stdin perintah kanan.
- `>` menimpa file dengan stdout, `>>` menambahkan, `2>` menulis stderr.

```bash
pwd ; hostname
systemctl is-active sshd && echo "ssh aktif"
systemctl is-active firewalld || echo "firewalld tidak aktif"
ls /etc/os-release /tidak-ada 2> ~/error.log
```

> [!WARNING]
> Jangan menulis `sudo cmd > /file-root`. Redirection dijalankan oleh shell Anda sebelum `sudo`, sehingga file tetap dibuat sebagai user biasa atau gagal karena izin. Gunakan `sudo tee` untuk menulis file milik root: `echo "isi" | sudo tee /etc/contoh.conf`.

## Kode keluar dan alur

Setiap perintah mengembalikan kode keluar antara 0 dan 255. Kode 0 berarti berhasil, kode bukan nol berarti gagal atau hasil khusus. Variabel `$?` menyimpan kode perintah terakhir:

```bash
true; echo $?
ls /etc/hosts >/dev/null; echo $?
ls /tidak-ada 2>/dev/null; echo $?
```

Contoh output:

```text
0
0
2
```

Kode `127` berarti perintah tidak ditemukan, `126` berarti file tidak dapat dieksekusi, dan `130` muncul setelah proses dihentikan dengan `Ctrl+C`. Jangan menganggap semua kode bukan nol sebagai kerusakan; `grep` mengembalikan 1 bila pola tidak ditemukan. Untuk skrip yang memakai pipa, aktifkan `set -o pipefail` agar kegagalan di sisi kiri tidak tertutup.

## Checklist

- [ ] Saya dapat menulis perintah dengan opsi pendek dan panjang yang benar.
- [ ] Saya membedakan kutip tunggal dan kutip ganda serta mengutip variabel.
- [ ] Saya memakai Tab, `Ctrl+R`, `Ctrl+C`, dan command substitution `$(...)`.
- [ ] Saya memakai `&&`, `||`, pipa, dan redirection sesuai kebutuhan.
- [ ] Saya dapat membaca `$?` dan tidak memakai `sudo cmd >` untuk file root.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Lab: Mengakses Command Line](/system-administration/012-lab-mengakses-command-line), dan [Mengalihkan Output ke File atau Program](/system-administration/030-mengalihkan-output-ke-file-atau-program).
