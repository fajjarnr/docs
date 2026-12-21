# Guided Exercise: Autentikasi SSH Berbasis Key

Latihan ini memasang autentikasi kunci dari workstation ke server lab, merapikan akses dengan alias, memakai `ssh-agent`, dan membuktikan bahwa kunci benar-benar dipakai. Konfigurasi `sshd` tidak diubah, jadi latihan ini tidak berisiko mengunci akses.

## Tujuan dan persiapan

Tujuan latihan adalah membuat pasangan kunci Ed25519 berpassphrase, memasang public key, menguji `ssh-agent`, dan memverifikasi login kunci lewat journal server. Anda memerlukan workstation sebagai klien dan server lab RHEL 9 dengan `sshd` aktif. Contoh memakai user `budi` dan alamat `192.0.2.10`. Login password ke server harus masih berfungsi.

Buka satu sesi SSH ke server dan biarkan tetap terbuka selama latihan. Di workstation, pastikan perintah berikut tersedia:

```bash
ssh -V
command -v ssh-keygen ssh-copy-id ssh-add
```

## Langkah 1: Buat kunci Ed25519

Di workstation, buat pasangan kunci dengan komentar identitas. Masukkan passphrase saat diminta:

```bash
ssh-keygen -t ed25519 -C "budi@workstation-lab"
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519
ls -l ~/.ssh/id_ed25519 ~/.ssh/id_ed25519.pub
```

Izin private key harus `-rw-------`.

## Langkah 2: Pasang public key di server

Salin hanya file publik ke server. Perintah akan meminta password akun satu kali:

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub budi@192.0.2.10
```

Di server, verifikasi izin direktori dan file:

```bash
ls -ld ~ ~/.ssh
ls -l ~/.ssh/authorized_keys
```

Home tidak boleh dapat ditulis grup atau other, `.ssh` harus `700`, dan `authorized_keys` harus `600`.

## Langkah 3: Buat alias dan gunakan agent

Tambahkan blok berikut ke `~/.ssh/config` di workstation, lalu jalankan `chmod 600 ~/.ssh/config`:

```ssh-config
Host servera-key
    HostName 192.0.2.10
    User budi
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

Jalankan agent, tambahkan kunci, dan periksa daftarnya:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
ssh-add -l
```

`ssh-add -l` harus menampilkan satu baris bertipe `ED25519`.

## Langkah 4: Uji login dan periksa log server

Di workstation, buka sesi baru tanpa menutup sesi lama:

```bash
ssh servera-key hostname
ssh -v servera-key true 2>&1 | grep -E 'Offering public key|Server accepts key'
```

Di server, periksa journal:

```bash
sudo journalctl -u sshd -n 20 --no-pager | grep 'Accepted publickey'
```

Contoh output (nilai dapat berbeda):

```text
Dec 21 11:04:18 lab01 sshd[2310]: Accepted publickey for budi from 192.0.2.50 port 51234 ssh2: ED25519 SHA256:4Kd9mR2xT...
```

## Kriteria verifikasi

- `~/.ssh/id_ed25519` dan `.pub` ada dengan izin `600` untuk private key.
- `ssh-add -l` menampilkan fingerprint kunci Ed25519.
- `ssh servera-key hostname` berhasil tanpa password akun.
- Journal server mencatat `Accepted publickey` untuk user yang benar.

## Pembersihan dan pemulihan

Latihan ini tidak mengubah `sshd_config`. Untuk mengembalikan klien:

```bash
ssh-add -d ~/.ssh/id_ed25519
```

Hapus blok `Host servera-key` dari `~/.ssh/config` secara manual. Di server, hapus baris kunci berkomentar `budi@workstation-lab` dari `~/.ssh/authorized_keys` hanya jika kunci uji tidak dipakai lagi. Jangan menghapus kunci atau entri milik akun lain. Uji login password atau kunci lama tetap bekerja sebelum menutup sesi cadangan.

> [!TIP]
> Bila `ssh-copy-id` gagal karena autentikasi password sudah dimatikan, gunakan sesi lain yang masih terbukti bisa login atau akses konsol. Jangan mengubah `sshd_config` di latihan ini.

Pelajaran terkait: [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key), [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh), dan [Lab: Mengonfigurasi dan Mengamankan SSH](/system-administration/080-lab-mengonfigurasi-dan-mengamankan-ssh).
