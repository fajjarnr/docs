# Teks, Regex, dan Alias

Admin jarang bekerja dengan satu berkas saja. Pekerjaan nyata melibatkan ratusan nama berkas, potongan log, dan perintah yang diulang sepanjang hari. Shell menyediakan globbing untuk nama berkas, `grep`, `sed`, dan `awk` untuk teks, `xargs` untuk batch, serta alias dan fungsi untuk mempercepat ketikan. Lesson ini merangkum alat-alat itu dengan contoh praktis.

## Globbing dan brace expansion

Glob `*`, `?`, dan `[...]` mencocokkan nama berkas berdasarkan pola. Tanda kutip mematikan perluasan glob, jadi `'*.log'` dikirim apa adanya ke perintah seperti `find`.

Brace expansion membuat daftar tanpa menulis ulang:

```bash
mkdir -p /backup/{db,config,logs}
cp /etc/nginx/nginx.conf{,.bak}
for ext in log conf; do echo "*.${ext}"; done
```

Perintah pertama membuat tiga direktori, yang kedua menyalin konfigurasi menjadi `nginx.conf.bak`, dan loop menampilkan dua pola. Brace expansion terjadi sebelum globbing, jadi hasilnya bisa digabung dengan pola nama berkas.

## grep, sed, dan awk

`grep -E` mendukung regex diperluas, termasuk `|`, `+`, dan pengelompokan:

```bash
grep -E 'error|warn' /var/log/messages
grep -riE 'listen|server_name' /etc/nginx/
```

Opsi `-r` mencari rekursif dan `-i` mengabaikan huruf besar kecil. Batasi pencarian ke direktori yang relevan agar tidak membaca seluruh sistem.

`sed` mengganti teks secara stream. Selalu uji dengan `-n` dan `p` sebelum memakai `-i`:

```bash
sed -n 's/^PermitRootLogin.*/PermitRootLogin no/p' /etc/ssh/sshd_config
sed -i.bak 's/^PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
```

Akhiran `.bak` pada `-i` membuat salinan sebelum perubahan, sehingga mudah dikembalikan bila salah.

`awk` cocok untuk memilih dan menghitung kolom:

```bash
awk '{print $1}' /var/log/secure | sort | uniq -c | sort -nr | head
```

Perintah itu menghitung alamat atau nama yang paling sering muncul di kolom pertama log autentikasi.

## xargs dan find

`xargs` mengubah input menjadi argumen perintah. Untuk nama berkas yang mengandung spasi, pasangkan `-print0` dengan `-0`:

```bash
find /tmp -name '*.tmp' -mtime +7 -print0 | xargs -0 rm -v
```

Perintah di atas menghapus berkas sementara yang lebih tua dari tujuh hari. Tidak ada tahap konfirmasi, jadi pastikan pola dan umur berkas benar. Uji dulu dengan `-print` sebelum mengganti aksi menjadi `rm`.

## Alias, fungsi, riwayat, dan tmux

Alias dan fungsi di `~/.bashrc` menghemat ketikan untuk perintah interaktif. Fungsi lebih fleksibel karena menerima argumen:

```bash
alias ll='ls -lah'
alias journalerr='journalctl -p err -b'

gv() {
  grep -rn --include='*.conf' "$1" /etc/
}
```

Setelah mengubah `~/.bashrc`, muat ulang dengan `source ~/.bashrc`. Jangan menimpa perintah penting seperti `rm` dengan alias yang mengubah perilakunya; itu membingungkan saat orang lain memakai akun Anda atau membaca skrip.

Riwayat adalah alat tercepat. `!!` mengulang perintah terakhir, `!$` memakai argumen terakhir, dan `sudo !!` sering menyelamatkan saat lupa hak root. `Ctrl+R` mencari riwayat secara interaktif. Tambahkan `HISTSIZE=10000` dan `HISTCONTROL=ignoredups:erasedups` di `~/.bashrc`.

Untuk pekerjaan panjang yang harus bertahan saat koneksi SSH putus, gunakan `tmux`:

```bash
tmux new -s admin
# Ctrl+B, D untuk detach
tmux attach -t admin
```

Tmux menjaga sesi tetap hidup dan memudahkan memantau `journalctl -f` sambil menjalankan perintah lain.

## Ringkasan

Pilih alat sesuai pekerjaan: glob dan brace untuk nama berkas, `grep`/`sed`/`awk` untuk isi teks, dan `xargs -0` untuk batch yang aman. Simpan alias, fungsi, dan riwayat yang rapi di `~/.bashrc`, lalu lindungi sesi panjang dengan `tmux`. Uji perintah destruktif tanpa aksi hapus terlebih dahulu.
