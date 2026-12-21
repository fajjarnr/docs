# Jaringan dan SSH di server Linux

Sebagian besar pekerjaan mengelola server dilakukan lewat jaringan: menghubungkan klien, memeriksa port, membaca DNS, memastikan sertifikat TLS, dan mengamankan akses SSH. Bab ini berurutan dari lapisan lokal ke lapisan aplikasi, dengan perintah yang bisa langsung dipakai untuk diagnosis.

## Alamat, rute, dan port

`ip` adalah perintah modern pengganti `ifconfig` dan `route`. `ip addr` menampilkan antarmuka dan alamat, `ip route` menampilkan tabel rute dan gateway default. `ss` menampilkan socket dan port yang sedang mendengarkan.

```bash
ip -br addr
ip route
ss -tulpn
ss -tnp state established
```

Opsi `ss -tulpn` berarti TCP dan UDP, listening, dengan nama proses. Jika port 443 tidak muncul di daftar padahal layanan dikira berjalan, kemungkinan proses gagal bind atau mendengarkan di alamat tertentu saja. `ip route` yang kosong pada gateway default menjelaskan mengapa server tidak bisa menjangkau internet.

## DNS dan resolusi nama

Server memakai `/etc/resolv.conf` untuk resolver dan `/etc/hosts` untuk pemetaan lokal. Urutan pencarian diatur `/etc/nsswitch.conf`. Untuk menguji resolusi, `dig` bertanya langsung ke DNS, sedangkan `getent hosts` mengikuti jalur resolusi sistem termasuk `/etc/hosts`.

```bash
getent hosts example.com
dig +short example.com
dig @1.1.1.1 example.com A
resolvectl status
```

Kegagalan DNS sering tampak seperti masalah koneksi umum. Pastikan nama bisa diresolusi sebelum menyalahkan aplikasi. Jika `dig` berhasil tetapi `getent` gagal, periksa `/etc/hosts` atau konfigurasi nsswitch; jika keduanya gagal, periksa resolver dan konektivitas ke server DNS.

## HTTP dan TLS dengan curl

`curl` berguna untuk memeriksa lapisan HTTP dari server maupun dari mesin lain. `-v` menampilkan detail handshake TLS dan header, `-I` hanya mengambil header, dan `-k` melewati verifikasi sertifikat, yang sebaiknya hanya untuk diagnosis, bukan solusi permanen.

```bash
curl -I https://example.com
curl -v https://example.com/health
curl --resolve example.com:443:127.0.0.1 https://example.com/
curl -o /dev/null -s -w '%{http_code} %{time_total}\n' https://example.com
```

TLS dapat diperiksa terpisah dengan `openssl s_client` untuk melihat rantai sertifikat dan tanggal kedaluwarsa. Jika klien melaporkan sertifikat tidak valid, periksa nama host pada sertifikat, rantai intermediate, dan jam sistem. Jam yang salah membuat validasi sertifikat gagal meskipun sertifikatnya benar.

## Firewall dan kehati-hatian

Firewall host menyaring trafik masuk dan keluar. Di Ubuntu, `ufw` menyediakan antarmuka sederhana; di banyak distribusi lain, `nftables` atau `firewalld` dipakai langsung. Aturan harus dibaca sebagai kebijakan: izinkan yang diperlukan, tolak sisanya, dan selalu izinkan SSH sebelum mengaktifkan kebijakan default deny.

```bash
sudo ufw status verbose
sudo ufw allow OpenSSH
sudo ufw allow 443/tcp
sudo ufw enable
```

```bash
# contoh tampilan ruleset nftables, bukan untuk ditempel tanpa membaca konteks
sudo nft list ruleset
```

Peringatan: mengaktifkan firewall dengan kebijakan `deny` tanpa aturan SSH dapat mengunci Anda dari server. Jika bekerja melalui SSH, pastikan aturan SSH sudah ada dan uji dari sesi kedua sebelum menutup sesi pertama. Di lingkungan cloud, security group atau firewall eksternal juga harus selaras.

## SSH key dan akses yang lebih aman

Autentikasi kunci publik lebih aman dan lebih nyaman daripada kata sandi. Buat pasangan kunci dengan `ssh-keygen`, salin kunci publik ke server dengan `ssh-copy-id`, lalu uji login sebelum menonaktifkan metode lain. Kunci privat tidak pernah meninggalkan mesin klien.

```bash
ssh-keygen -t ed25519 -a 100 -C 'deploy@laptop'
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@<server>
ssh deploy@<server>
```

Di server, pastikan direktori `~/.ssh` berizin `700` dan `~/.ssh/authorized_keys` berizin `600`. Izin yang terlalu longgar membuat sshd menolak kunci. Untuk membatasi perintah yang boleh dijalankan sebuah kunci, tambahkan opsi di depan baris kunci pada `authorized_keys`.

Konfigurasi sshd ada di `/etc/ssh/sshd_config` dan file di `/etc/ssh/sshd_config.d/`. Setelah mengubahnya, validasi dengan `sshd -t` lalu muat ulang layanan.

```text
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AllowUsers deploy
MaxAuthTries 3
```

Jangan menonaktifkan autentikasi kata sandi sebelum Anda yakin login dengan kunci berhasil dan punya akses pemulihan bila terkunci. Semua perubahan sebaiknya diuji di sesi SSH baru sebelum menutup sesi lama.

## Transfer file

`scp` cukup untuk menyalin satu file. Untuk direktori, sinkronisasi berulang, atau transfer yang bisa dilanjutkan, `rsync` melalui SSH lebih baik. `rsync -av` mempertahankan atribut dan tampil verbose; `--delete` menghapus file di tujuan yang tidak ada di sumber, sehingga harus dipakai dengan hati-hati dan didahului `--dry-run`.

```bash
scp app.conf deploy@<server>:/srv/app/
rsync -av --dry-run /srv/app/ deploy@<server>:/srv/app/
rsync -av /srv/app/ deploy@<server>:/srv/app/
```

Perhatikan garis miring di akhir path sumber: `/srv/app/` menyalin isi direktori, sedangkan `/srv/app` menyalin direktorinya sebagai satu entri.

## Pola diagnosis jaringan

Mulai dari bawah: apakah antarmuka punya alamat dan rute? Apakah nama bisa diresolusi? Apakah port mendengarkan? Apakah firewall mengizinkan? Apakah aplikasi merespons di `localhost`? Baru setelah itu periksa TLS dan lapisan aplikasi. Urutan ini mencegah perubahan firewall atau DNS yang tidak perlu.
