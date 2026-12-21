# Guided Exercise 11: Mengonfigurasi SSH Key

Latihan ini memasang autentikasi kunci dari sisi klien ke server lab, merapikan akses dengan alias, dan memverifikasi bahwa kunci benar-benar dipakai. Konfigurasi `sshd` tidak diubah, jadi latihan ini tidak berisiko mengunci akses.

## Tujuan

- Membuat pasangan kunci Ed25519 berpassphrase.
- Memasang public key ke akun di server lab.
- Membuat alias di `~/.ssh/config`.
- Memakai `ssh-agent` dan membuktikan login memakai kunci lewat sesi baru.

## Persiapan

Anda memerlukan mesin klien (laptop atau VM kedua) dan server lab RHEL 9 dengan `sshd` aktif. Contoh memakai user `budi` di klien dan `budi` di server `192.0.2.10`; sesuaikan alamat dan nama user. Login password ke server harus masih berfungsi sebelum mulai. Buka satu sesi SSH ke server dan biarkan tetap terbuka sepanjang latihan. Pastikan klien memiliki perintah `ssh`, `ssh-keygen`, dan `ssh-copy-id`.

```bash
ssh -V
systemctl status sshd --no-pager
```

## Langkah

1. Di klien, buat pasangan kunci Ed25519 dengan komentar identitas. Masukkan passphrase saat diminta:

```bash
ssh-keygen -t ed25519 -C "budi@laptop-lab"
```

2. Periksa dan perketat izin file:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519
ls -l ~/.ssh/id_ed25519 ~/.ssh/id_ed25519.pub
```

3. Salin hanya public key ke server:

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub budi@192.0.2.10
```

Jika `ssh-copy-id` tidak tersedia, tambahkan isi `id_ed25519.pub` ke `~/.ssh/authorized_keys` di server secara manual. Di server, periksa izin:

```bash
ls -ld ~ ~/.ssh
ls -l ~/.ssh/authorized_keys
```

Home tidak boleh bisa ditulis grup atau other, `.ssh` harus `700`, dan `authorized_keys` harus `600`.

4. Buat alias di klien pada `~/.ssh/config`:

```sshconfig
Host lab
    HostName 192.0.2.10
    User budi
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

Kemudian jalankan `chmod 600 ~/.ssh/config`.

5. Jalankan agent dan tambahkan kunci. Passphrase diminta satu kali:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
ssh-add -l
```

Keluaran `ssh-add -l` harus memuat satu baris dengan tipe `ED25519`.

6. Uji login di sesi baru tanpa menutup sesi lama:

```bash
ssh lab
```

Anda seharusnya masuk tanpa diminta password akun. Untuk bukti yang lebih rinci, jalankan `ssh -v lab` dan cari baris `Offering public key` serta `Server accepts key`. Di server, log juga bisa diperiksa:

```bash
sudo journalctl -u sshd -n 20 --no-pager | grep 'Accepted publickey'
```

7. Tutup sesi uji dengan `exit`, lalu tetap biarkan sesi lama terbuka. Periksa konfigurasi klien yang dipakai dengan `ssh -G lab | grep -E '^(hostname|user|identityfile)'`.

## Verifikasi

- `~/.ssh/id_ed25519` dan `.pub` ada, izin private key `600`.
- `ssh-add -l` menampilkan fingerprint kunci Ed25519.
- `ssh lab` berhasil tanpa password akun; passphrase hanya diminta saat `ssh-add`.
- Log server mencatat `Accepted publickey` untuk user yang benar.

## Troubleshooting

Bila muncul `Permission denied (publickey)`, jalankan `ssh -vvv lab` dan periksa apakah klien menawarkan kunci yang benar. Di server, periksa `ls -ld ~ ~/.ssh`, izin `authorized_keys`, dan label SELinux dengan `ls -Z ~/.ssh/authorized_keys` lalu `sudo restorecon -Rv ~/.ssh` bila perlu. Bila agent tidak menawarkan kunci, pastikan `SSH_AUTH_SOCK` ada di shell (`echo $SSH_AUTH_SOCK`) dan `ssh-add -l` tidak kosong. Bila `ssh-copy-id` gagal karena autentikasi password sudah dimatikan sebelumnya, gunakan sesi lain yang masih terbukti bisa login atau akses konsol; jangan mengubah `sshd_config` di latihan ini.
