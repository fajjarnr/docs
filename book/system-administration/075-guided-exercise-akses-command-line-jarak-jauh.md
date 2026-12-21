# Guided Exercise: Akses Command Line Jarak Jauh

Latihan ini menghubungkan workstation ke server RHEL 9 dengan SSH untuk pertama kali, memverifikasi host key, membuat alias, menjalankan perintah jarak jauh, dan menyalin file. Konfigurasi `sshd` tidak diubah, jadi latihan ini tidak berisiko mengunci akses.

## Tujuan dan persiapan

Anda memerlukan dua mesin: workstation sebagai klien dan server lab RHEL 9 dengan `sshd` aktif. Contoh memakai user `budi` di workstation dan server `servera.lab.example.com` dengan alamat `192.0.2.10`. Siapkan akses konsol atau sesi kedua ke server untuk melihat fingerprint host key. Login password ke server harus masih berfungsi.

Pastikan klien memiliki perkakas OpenSSH dan server dapat dijangkau:

```bash
ssh -V
ping -c 3 192.0.2.10
```

## Langkah 1: Verifikasi fingerprint server

Di server, tampilkan fingerprint host key Ed25519:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

Catat nilai `SHA256:...`. Di workstation, jalankan koneksi pertama ke server dan bandingkan fingerprint yang muncul dengan catatan tadi sebelum menjawab `yes`:

```bash
ssh budi@192.0.2.10
```

Setelah masuk, jalankan `exit` untuk kembali ke workstation.

## Langkah 2: Buat alias di ~/.ssh/config

Tambahkan blok berikut ke `~/.ssh/config`, lalu perketat izinnya:

```ssh-config
Host servera
    HostName 192.0.2.10
    User budi
```

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
printf '%s\n' 'Host servera' '    HostName 192.0.2.10' '    User budi' >> ~/.ssh/config
chmod 600 ~/.ssh/config
ssh -G servera | grep -E '^(hostname|user)'
```

Hasil yang diharapkan adalah `hostname 192.0.2.10` dan `user budi`.

## Langkah 3: Jalankan perintah jarak jauh

```bash
ssh servera hostname
ssh servera 'uptime && df -h /'
```

Keluaran pertama harus menampilkan hostname server, sedangkan perintah kedua menampilkan uptime dan pemakaian filesystem root.

## Langkah 4: Salin file dengan scp

Buat file uji di workstation, salin ke server, lalu salin kembali ke nama berbeda:

```bash
echo "uji ssh $(date -Is)" > ~/ssh-lab.txt
scp ~/ssh-lab.txt servera:/home/budi/
ssh servera cat /home/budi/ssh-lab.txt
scp servera:/home/budi/ssh-lab.txt ~/ssh-lab-kembali.txt
```

Isi kedua file harus sama.

## Kriteria verifikasi

- Fingerprint host key yang diterima sama dengan hasil `ssh-keygen -lf` di server.
- `ssh servera hostname` menampilkan hostname server tanpa membuka shell interaktif.
- `ssh -G servera` menunjukkan HostName dan User yang benar.
- File uji berhasil disalin bolak-balik dengan `scp`.

## Pembersihan dan pemulihan

Hapus alias dan file uji dari workstation, lalu hapus file uji di server:

```bash
sed -i '/^Host servera$/,$d' ~/.ssh/config
rm -f ~/ssh-lab.txt ~/ssh-lab-kembali.txt
ssh servera rm -f /home/budi/ssh-lab.txt
```

Perintah `sed` di atas menghapus mulai dari blok `Host servera` sampai akhir file, jadi aman hanya karena blok tersebut ditambahkan di akhir `~/.ssh/config`. Jika Anda memiliki blok lain setelahnya, hapus blok secara manual dengan editor.

Jika ingin menghapus entri host dari `known_hosts`, gunakan `ssh-keygen -R 192.0.2.10` (hati-hati bila host itu masih dipakai). Latihan ini tidak mengubah konfigurasi `sshd`.

> [!TIP]
> Jika koneksi pertama menampilkan peringatan `REMOTE HOST IDENTIFICATION HAS CHANGED`, jangan langsung menghapus entri `known_hosts`. Pastikan dulu apakah server memang diinstal ulang atau ada perubahan host key yang sah.

Pelajaran terkait: [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh) dan [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key).
