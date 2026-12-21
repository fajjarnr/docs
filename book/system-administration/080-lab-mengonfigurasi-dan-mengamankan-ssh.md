# Lab: Mengonfigurasi dan Mengamankan SSH

Mengunci akses SSH butuh jalur cadangan. Bayangkan Anda mengganti kunci pintu depan sambil masih menyimpan kunci pintu belakang: bila kunci baru ternyata salah, Anda masih bisa masuk. Lab ini mematikan tiga jalur masuk sekaligus, login langsung sebagai root, autentikasi password, dan akun di luar grup yang diizinkan, lewat file drop-in `sshd_config`. Karena satu kesalahan bisa mengunci administrator dari jaringan, kerjakan seluruh latihan di VM lab yang sudah punya snapshot dan akses konsol hypervisor.

## Tujuan

- Membuat pasangan kunci dan memasang kunci publik agar login berjalan tanpa password.
- Menonaktifkan login root langsung dan autentikasi password lewat drop-in.
- Membatasi akun yang boleh masuk dengan `AllowGroups`.
- Memvalidasi konfigurasi, me-reload layanan, dan menguji dari sesi baru tanpa menutup sesi lama.
- Memahami bahwa baris yang dikomentari di `sshd_config` menunjukkan nilai default, dan bahwa `PubkeyAuthentication` aktif secara default.

## Persiapan

- VM RHEL 9 dengan akses konsol hypervisor yang sudah diuji, dan snapshot bernama `sebelum-lab-11` dibuat sebelum ada perubahan.
- Satu sesi SSH ke VM yang dibiarkan terbuka selama latihan, ditambah terminal kedua di workstation untuk menguji.
- User uji non-root, misalnya `budi`, yang punya hak `sudo`. Siapkan pula user pembanding di luar grup yang sama untuk menguji penolakan.

Sebelum mengubah apa pun, catat konfigurasi yang sedang berlaku. Perintah `sshd -T` mencetak hasil akhir setelah seluruh berkas konfigurasi dan drop-in dibaca, jadi pakai hasilnya sebagai acuan pembanding:

```bash
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|kbdinteractiveauthentication|allowusers|allowgroups'
sudo ls -l /etc/ssh/sshd_config.d/
sudo grep -RniE 'permitrootlogin|passwordauthentication|kbdinteractiveauthentication|allowgroups' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
```

> [!WARNING]
> Jangan menutup sesi SSH lama atau menjalankan `systemctl restart sshd` saat pengujian. Perintah `reload` membaca ulang konfigurasi tanpa memutus koneksi yang sudah berjalan, sementara `restart` dapat memutus sesi Anda sendiri. Bila sesi baru gagal, pulihkan drop-in dari sesi lama, jalankan `sudo sshd -t`, lalu `sudo systemctl reload sshd`.

## Langkah 1: Pastikan autentikasi kunci bekerja

Login berbasis kunci harus terbukti berhasil sebelum password dimatikan. Dari workstation, buat pasangan kunci untuk `budi` tanpa passphrase supaya bisa dipakai dalam pengujian berulang:

```bash
ssh-keygen -t ed25519 -C budi@workstation
```

Perintah ini menghasilkan `~/.ssh/id_ed25519` sebagai private key dan `~/.ssh/id_ed25519.pub` sebagai public key. Private key tidak boleh dibagikan. Salin public key ke akun `budi` di VM:

```bash
ssh-copy-id budi@192.0.2.10
ssh budi@192.0.2.10 hostname
```

`ssh-copy-id` memasukkan kunci ke berkas `~/.ssh/authorized_keys` di server dan meminta password sekali sebagai otorisasi. Pada koneksi pertama, klien menyimpan identitas host; bila identitas itu berubah di kemudian hari, koneksi ditolak. Dari sesi kunci ini, uji juga bahwa `sudo` tetap bisa dipakai.

## Langkah 2: Bentuk grup pembatas

```bash
sudo groupadd sshusers
sudo usermod -aG sshusers budi
id budi
```

Keanggotaan grup baru terbaca pada sesi login berikutnya, bukan pada sesi yang sudah berjalan. Itulah sebabnya pengujian nanti memakai sesi baru. Pastikan `budi` masih memiliki hak `sudo` dan kunci publiknya sudah terpasang di `~/.ssh/authorized_keys`.

## Langkah 3: Tulis drop-in hardening

Bila direktori drop-in sudah berisi berkas yang mengatur direktif yang sama, beri berkas baru nama yang lebih awal secara alfabetis agar aturannya menang. Tulis dengan `sudo tee`:

```bash
sudo tee /etc/ssh/sshd_config.d/01-hardening-lab.conf > /dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowGroups sshusers
EOF
```

Perlu diingat, `PermitRootLogin no` dan `PasswordAuthentication no` harus diedit sebagai direktif aktif, bukan sebagai contoh yang masih dikomentari. Baris yang dikomentari hanya memperlihatkan nilai bawaan. Karena `PubkeyAuthentication` memang aktif secara default, mencantumkannya secara eksplisit di drop-in membuat niat konfigurasi lebih jelas.

## Langkah 4: Validasi dan reload

```bash
sudo sshd -t && echo "konfigurasi valid"
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|allowgroups'
sudo systemctl reload sshd
```

Contoh keluaran (nilai dapat berbeda):

```text
konfigurasi valid
permitrootlogin no
passwordauthentication no
pubkeyauthentication yes
allowgroups sshusers
```

`sshd -t` hanya memeriksa sintaks, jadi jangan menggantinya dengan `reload` sebelum pemeriksaan selesai. Untuk menguji secara lebih terarah, opsi klien `-o` dapat memaksa satu metode tertentu, misalnya `-o PubkeyAuthentication=no` atau `-o PasswordAuthentication=yes`, supaya jelas bahwa penolakan benar-benar berasal dari direktif yang Anda ubah.

## Langkah 5: Uji akses dari sesi baru

Tanpa menutup sesi lama, buka terminal kedua dan coba tiga skenario:

```bash
ssh budi@192.0.2.10 hostname
ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password budi@192.0.2.10
ssh root@192.0.2.10
```

Login kunci sebagai `budi` harus berhasil dan user tetap bisa menjalankan `sudo`. Login dengan password dan login root harus gagal, biasanya dengan pesan yang menyebut `publickey` atau `Permission denied`. Secara default `ssh` lebih dulu mencoba kunci; bila kunci untuk user itu tidak ada, klien jatuh ke password. Setelah tiga kali gagal, koneksi ditutup dengan pesan yang merangkum metode yang tersedia. Bila ada user uji di luar `sshusers`, login user itu juga harus ditolak.

Periksa jejaknya di log server:

```bash
sudo journalctl -u sshd -n 40 --no-pager
```

Cari bukti `Accepted publickey` untuk `budi` dan penolakan untuk root serta metode password.

## Kriteria verifikasi

- Drop-in ada, `sshd -t` sukses, dan `sshd -T` menunjukkan `permitrootlogin no`, `passwordauthentication no`, `pubkeyauthentication yes`, serta `allowgroups sshusers`.
- Sesi baru sebagai anggota `sshusers` berhasil memakai kunci dan mendapat hak `sudo`.
- Login root dan login berbasis password ditolak.
- Sesi lama tetap terbuka selama pengujian dan tidak ada `restart` pada `sshd`.
- Hasil setiap perintah uji dan potongan log dicatat.

## Pembersihan dan pemulihan

Untuk mengembalikan konfigurasi awal dari sesi lama:

```bash
sudo rm -f /etc/ssh/sshd_config.d/01-hardening-lab.conf
sudo sshd -t
sudo systemctl reload sshd
```

Bila ingin menghapus user dari grup, jalankan `sudo gpasswd -d budi sshusers` dan `sudo groupdel sshusers` setelah drop-in dihapus. Bila seluruh sesi SSH hilang, masuk lewat konsol hypervisor atau kembalikan snapshot `sebelum-lab-11`. Setelah pemulihan, uji bahwa login kunci atau password lama bekerja lagi sebelum menutup sesi terakhir.

> [!CAUTION]
> Pastikan kunci publik sudah terpasang dan diuji sebelum menutup sesi lama. Kesalahan pada `PasswordAuthentication no` dan `KbdInteractiveAuthentication no` dapat menghilangkan semua jalur login sekaligus.

Pelajaran terkait: [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh) dan [Ringkasan](/system-administration/081-ringkasan).
