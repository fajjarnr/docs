# Login dan Dasar Shell

Hampir semua pekerjaan administrator RHEL dilakukan dari command line. Pelajaran ini membahas cara masuk ke shell, membaca prompt, dan memakai sintaks dasar dengan aman. Setelah memahami bagian ini, Anda bisa bekerja lebih cepat dan mengurangi kesalahan ketik.

## Login lokal dan jarak jauh

Di mesin fisik atau mesin virtual, Anda bisa login lewat konsol teks atau terminal di lingkungan grafis. Untuk server, cara paling umum adalah SSH dari komputer lain:

```bash
ssh user@server.lab.example.com
```

Setelah login sebagai user biasa, gunakan `sudo` untuk perintah yang membutuhkan hak root:

```bash
sudo dnf update
```

Hindari login langsung sebagai root, terutama lewat jaringan. Jika `sudo` belum tersedia untuk user Anda, minta administrator menambahkannya. Setelah selesai bekerja, keluar dengan `exit`. Sesi SSH yang dibiarkan terbuka adalah akses yang tidak terkunci.

## Anatomi prompt Bash

Prompt default RHEL kurang lebih terlihat seperti ini:

```text
[andi@web01 ~]$
```

Isinya: nama user, nama host, direktori kerja saat ini, dan penanda hak. Tanda `$` berarti user biasa, sedangkan `#` berarti root. Tanda `~` adalah direktori home user. Jika Anda berada di direktori lain, prompt menampilkan path-nya.

Untuk memastikan posisi dan identitas, gunakan:

```bash
whoami
hostname
pwd
echo $SHELL
```

Shell default di RHEL 9 adalah bash. Prompt diatur lewat variabel `PS1`, tetapi Anda belum perlu mengubahnya untuk mulai bekerja.

Contoh output (nilai dapat berbeda):

```text
andi
lab01
/home/andi
/bin/bash
```

Output di atas menunjukkan user biasa `andi`, host `lab01`, direktori home, dan shell `/bin/bash`. Selanjutnya pelajari navigasi dan variabel di [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell) serta alur perintah di [Exit Code, Operator, dan Alur Perintah](/system-administration/012-exit-code-dan-alur-perintah).

## Sintaks perintah dan penggabungan

Format umum perintah adalah nama perintah, opsi, lalu argumen:

```bash
ls -l /var/log
```

Opsi pendek ditulis dengan satu tanda hubung (`-l`), opsi panjang dengan dua (`--human-readable`). Opsi panjang lebih jelas dibaca saat menulis dokumentasi atau skrip.

Anda bisa menjalankan beberapa perintah dalam satu baris:

```bash
pwd ; hostname
systemctl is-active sshd && echo "ssh aktif"
systemctl is-active firewalld || echo "firewalld tidak aktif"
```

Tanda `;` menjalankan perintah berikutnya apa pun hasil sebelumnya. `&&` hanya melanjutkan jika perintah pertama berhasil. `||` hanya melanjutkan jika perintah pertama gagal. Operator `|` mengirim output satu perintah ke perintah lain.

## Kutipan, completion, dan riwayat

Quoting menentukan apakah shell menafsirkan isi string:

```bash
echo 'nilai $HOME tidak diperluas'
echo "nilai $HOME diperluas"
echo nama\ dengan\ spasi
```

Kutip tunggal membuat semuanya literal. Kutip ganda tetap memperluas variabel seperti `$HOME`. Backslash melindungi satu karakter, misalnya spasi pada nama file. Biasakan mengutip nama file yang mungkin berisi spasi.

Tekan Tab untuk melengkapi nama perintah, path, atau argumen. Tekan Tab dua kali untuk melihat pilihan bila ambigu. Bash juga menyimpan riwayat:

```bash
history
history | tail -20
```

Tekan `Ctrl+R` lalu ketik sebagian perintah untuk mencari riwayat secara interaktif. Periksa perintah yang ditemukan sebelum menjalankannya, terutama perintah destruktif.

## Checklist

> [!WARNING]
> Hindari login langsung sebagai root, terutama lewat SSH, dan jangan meninggalkan sesi SSH terbuka tanpa terkunci. Keluar dengan `exit` setelah selesai bekerja.

- [ ] Login sebagai user biasa dan gunakan `sudo` untuk tugas administratif.
- [ ] Pastikan posisi kerja dengan `pwd` sebelum mengubah file.
- [ ] Gunakan `&&` dan `||` untuk alur yang bergantung pada hasil perintah.
- [ ] Kutip nama file yang mengandung spasi.
- [ ] Periksa kembali perintah dari riwayat sebelum menjalankannya.

Pelajaran terkait: [Navigasi, Globbing, dan Variabel Shell](/system-administration/011-navigasi-dan-variabel-shell), [Exit Code, Operator, dan Alur Perintah](/system-administration/012-exit-code-dan-alur-perintah), dan [Kebiasaan Kerja dan Pencatatan di Lab RHEL](/system-administration/002-kebiasaan-kerja-di-lab).
