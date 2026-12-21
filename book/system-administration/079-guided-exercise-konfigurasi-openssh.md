# Guided Exercise: Konfigurasi OpenSSH

Latihan ini melarang login `root` lewat SSH dan mematikan autentikasi password di `servera`, lalu membuktikan hasilnya dari terminal kedua. Kunci untuk `operator2` dipasang lebih dulu, dan sesi yang sudah terbuka tidak pernah ditutup sampai perubahan terverifikasi.

## Tujuan dan persiapan

Setelah latihan, Anda dapat mengevaluasi `PermitRootLogin` dan `PasswordAuthentication`, memuat ulang `sshd`, serta menjelaskan mengapa `operator2` tetap bisa login sementara `root` dan `operator3` ditolak. Siapkan dua terminal di `workstation` dan akses konsol ke `servera` sebagai cadangan.

```bash
ssh student@serverb
su - operator2
```

Gunakan `redhat` sebagai kata sandi `operator2`. Biarkan terminal pertama tetap terbuka selama latihan.

## Langkah 1: Kunci untuk operator2

Buat pasangan kunci tanpa passphrase, lalu kirim kunci publik ke `servera`:

```bash
ssh-keygen
ssh-copy-id operator2@servera
```

Terima host key bila diminta dan gunakan `redhat` sebagai kata sandi `operator2` di `servera`. Periksa bahwa login berjalan tanpa kata sandi karena kunci sudah cocok:

```bash
ssh operator2@servera
exit
```

## Langkah 2: Pastikan jalur lama masih berfungsi

Sebelum mengubah apa pun, buktikan bahwa dua akun lain masih masuk memakai kata sandi:

```bash
ssh root@servera
exit
ssh operator3@servera
exit
```

Gunakan `redhat` untuk kedua akun. Login `root` memakai kata sandi karena belum ada kunci untuk akun itu, demikian pula `operator3`. Mencatat ketiga jalur ini penting untuk membedakan hasil sebelum dan sesudah hardening.

## Langkah 3: Larang login root

Masuk kembali sebagai `operator2` dengan kunci, lalu beralih ke `root` di `servera`:

```bash
ssh operator2@servera
su -
```

Ubah `PermitRootLogin` menjadi `no` di `/etc/ssh/sshd_config` dengan Vim, atau tulis drop-in lebih awal sesuai konvensi lokal, lalu muat ulang layanan:

```ssh-config
PermitRootLogin no
```

```bash
systemctl reload sshd
sshd -t
sshd -T | grep -i permitrootlogin
```

Untuk menguji satu koneksi tanpa mengubah berkas, Anda juga bisa memakai `ssh -o PubkeyAuthentication` atau `ssh -o PasswordAuthentication`.

Buka terminal kedua di `workstation`, lalu masuk ke `serverb` sebagai `operator2`. Bila login tanpa kata sandi belum tersedia, buat kunci di `workstation` dengan `ssh-keygen` dan salin publiknya dengan `ssh-copy-id operator2@serverb` seperti pada langkah satu. Coba login sebagai `root` ke `servera`:

```bash
ssh operator2@serverb
ssh root@servera
```

```text
root@servera's password:
Permission denied, please try again.
root@servera: Permission denied (publickey,gssapi-keyex,gssapi-with-mic,password).
```

Perintah `ssh` mencoba autentikasi kunci lebih dulu, lalu kata sandi. Keduanya gagal karena `root` dilarang.

## Langkah 4: Matikan autentikasi password

Kembali ke terminal pertama yang masih memiliki shell `root` di `servera`. Ubah `PasswordAuthentication` menjadi `no`, lalu muat ulang:

```ssh-config
PasswordAuthentication no
```

```bash
systemctl reload sshd
sshd -t
sshd -T | grep -Ei 'passwordauthentication|pubkeyauthentication'
```

Dari terminal kedua, coba login sebagai `operator3`:

```bash
ssh operator3@servera
```

```text
operator3@servera: Permission denied (publickey,gssapi-keyex,gssapi-with-mic).
```

`operator3` tidak punya kunci di `servera`, sedangkan kata sandi sudah tidak diterima. Periksa juga bahwa autentikasi kunci tetap aktif:

```bash
grep -n 'PubkeyAuthentication' /etc/ssh/sshd_config
```

```text
#PubkeyAuthentication yes
```

Baris berkomentar mencerminkan nilai default sebuah parameter. Dengan demikian autentikasi kunci sudah aktif tanpa perlu diubah, dan `operator2` tetap bisa masuk:

```bash
ssh operator2@servera
```

```text
[operator2@servera ~]$
```

## Langkah 5: Tuning drop-in tambahan

Tanpa menutup sesi lama, terapkan pengaturan kecil lewat drop-in untuk melatih validasi dan rollback:

```bash
sudo tee /etc/ssh/sshd_config.d/01-lab-tuning.conf > /dev/null <<'EOF'
MaxAuthTries 3
X11Forwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
EOF
sudo sshd -t && echo "konfigurasi valid"
sudo sshd -T | grep -Ei 'maxauthtries|x11forwarding|clientalive'
sudo systemctl reload sshd
```

Buka sesi baru untuk memastikan login masih berhasil, lalu kembalikan:

```bash
sudo rm -f /etc/ssh/sshd_config.d/01-lab-tuning.conf
sudo sshd -t
sudo systemctl reload sshd
sudo sshd -T | grep -Ei 'maxauthtries|x11forwarding|clientalive'
```

Nilai efektif harus kembali ke keadaan awal.

## Kriteria verifikasi

- `ssh operator2@servera` berhasil memakai kunci sebelum dan sesudah perubahan.
- `ssh root@servera` ditolak setelah `PermitRootLogin no`.
- `ssh operator3@servera` ditolak setelah `PasswordAuthentication no`.
- `PubkeyAuthentication` tetap aktif sebagai nilai bawaan.
- `sshd -t` sukses dan `sshd -T` menunjukkan nilai yang diharapkan.
- Sesi lama tidak pernah ditutup sebelum sesi baru terbukti berhasil.

## Pembersihan dan pemulihan

Tutup sesi `operator2` di `servera`, lalu di `serverb`, dari kedua terminal. Keluar dari shell `root` di terminal pertama, lalu keluar dari `serverb` kembali ke `student` di `workstation`.

Kembalikan pengaturan `sshd` di `servera` sebelum keluar dari sesi `root` atau lewat konsol:

```bash
sed -i -E 's/^PermitRootLogin no$/PermitRootLogin yes/' /etc/ssh/sshd_config
sed -i -E 's/^PasswordAuthentication no$/PasswordAuthentication yes/' /etc/ssh/sshd_config
sshd -t
systemctl reload sshd
sshd -T | grep -Ei 'permitrootlogin|passwordauthentication'
```

Bila perubahan ditulis lewat berkas drop-in, hapus berkas itu dengan `rm -f`, lalu ulangi `sshd -t` dan `systemctl reload sshd`.

> [!WARNING]
> Jangan menutup sesi SSH lama sebelum sesi baru terbukti berhasil. Jika sesi baru gagal, pulihkan berkas konfigurasi melalui sesi lama, jalankan `sshd -t`, lalu `systemctl reload sshd`. Jika semua sesi hilang, gunakan konsol hypervisor atau snapshot.

Pelajaran terkait: [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh) dan [Lab: Mengonfigurasi dan Mengamankan SSH](/system-administration/080-lab-mengonfigurasi-dan-mengamankan-ssh).
