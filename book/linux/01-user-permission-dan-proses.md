# User, permission, dan proses

Server produksi jarang dijalankan oleh satu akun superuser untuk semua hal. Pemisahan pengguna, izin yang ketat, dan pemahaman proses adalah pertahanan pertama sekaligus alat diagnosis. Bab ini membahas akun lokal, cara mengatur hak akses, pemakaian `sudo` yang bijak, lalu cara membaca dan mengendalikan proses.

## Pengguna, grup, dan sumber datanya

Linux menyimpan identitas lokal di beberapa file teks. `/etc/passwd` mendaftar nama pengguna, UID, GID, deskripsi, home, dan shell. `/etc/group` mendaftar grup dan anggotanya. `/etc/shadow` berisi hash kata sandi dan hanya dapat dibaca superuser. Anda hampir tidak perlu menyentuh file ini langsung; gunakan perintah pengelola.

```bash
id
id deploy
getent passwd deploy
getent group sudo
sudo useradd -m -s /bin/bash deploy
sudo passwd deploy
sudo usermod -aG sudo deploy
groups deploy
```

`useradd -m` membuat home directory, `-s` memilih shell. Opsi `-aG` menambahkan grup tanpa menghapus keanggotaan lama; ini penting karena `usermod -G` tanpa `a` menimpa seluruh daftar grup. Perubahan grup baru berlaku pada sesi login berikutnya.

## chmod, chown, dan umask

Izin dasar memiliki tiga lapis: pemilik, grup, lainnya. Setiap lapis memuat baca (`4`), tulis (`2`), dan eksekusi (`1`). Notasi simbolik dan oktal setara.

```bash
sudo chown deploy:deploy /srv/app/config.yaml
sudo chmod 640 /srv/app/config.yaml
sudo chmod u=rw,g=r,o= /srv/app/config.yaml
sudo chmod -R u+rwX,go-w /srv/app
```

Mode `640` memberi pemilik baca tulis, grup baca, lainnya tanpa akses. Huruf `X` hanya menambah eksekusi pada direktori atau file yang sudah eksekutabel, sehingga aman untuk `chmod -R`. Direktori butuh `x` agar bisa dimasuki dan `w` agar isinya bisa diubah. File skrip butuh `x`; file konfigurasi dan kunci privat tidak.

`umask` menentukan izin default file dan direktori baru. Nilai umum `022` menghasilkan file `644` dan direktori `755`; `027` memperketat grup dan menutup lainnya.

```bash
umask
umask 027
touch /tmp/baru.txt && ls -l /tmp/baru.txt
```

Hindari `chmod 777` sebagai solusi cepat masalah izin. Itu membuka akses tulis ke semua akun dan sering menutupi masalah kepemilikan yang sebenarnya.

## sudo dan least privilege

`sudo` menjalankan satu perintah dengan hak yang lebih tinggi berdasarkan aturan di `/etc/sudoers` dan `/etc/sudoers.d/`. Edit selalu memakai `visudo` atau `visudo -f` agar kesalahan sintaksis tertangkap sebelum file disimpan. Aturan yang terlalu longgar seperti `deploy ALL=(ALL) NOPASSWD: ALL` menghapus manfaat pemisahan akun. Lebih baik berikan hak sempit untuk perintah yang benar-benar dibutuhkan layanan.

```bash
sudo visudo -f /etc/sudoers.d/deploy
```

```text
deploy ALL=(root) /bin/systemctl restart myapp, /bin/journalctl -u myapp
```

Prinsip least privilege juga berlaku untuk proses: jalankan aplikasi sebagai pengguna khusus tanpa login shell, beri akses hanya ke direktori yang diperlukan, dan jangan menjalankan daemon sebagai `root` bila port rendah atau kebutuhan lain tidak memaksa.

## Proses dan identitasnya

Setiap proses punya PID, PPID, pemilik, status, dan konsumsi sumber daya. `ps` memberi potret, `top` atau `htop` memberi tampilan langsung. Di Linux, `/proc/<PID>/` membuka detail proses: `cmdline`, `status`, `fd`, dan `cwd`.

```bash
ps -eo pid,ppid,user,stat,%cpu,%mem,etime,cmd --sort=-%cpu | head
top -o %CPU
pgrep -a nginx
ls -l /proc/1/cwd
```

Status `R` berarti berjalan, `S` tidur, `D` menunggu I/O, `Z` zombie. Banyak proses `D` biasanya menandakan masalah storage. Kolom `TIME` dan `%CPU` membantu menemukan proses yang memakan CPU, tetapi selalu baca bersama `%MEM` dan kondisi disk.

## Sinyal dan job control

Sinyal adalah cara mengirim pesan ke proses. `SIGTERM` (15) meminta proses berhenti dengan rapi, `SIGINT` (2) sama dengan `Ctrl-C`, `SIGHUP` (1) sering dipakai untuk memuat ulang konfigurasi, dan `SIGKILL` (9) mematikan paksa tanpa memberi kesempatan membersihkan diri. Selalu coba `SIGTERM` lebih dulu.

```bash
kill <PID>
kill -TERM <PID>
kill -HUP $(pgrep -o nginx)
kill -KILL <PID>
pkill -u deploy -f worker
```

Job control berguna di shell interaktif. `Ctrl-Z` menghentikan job ke background, `bg` melanjutkannya di belakang, `fg` mengembalikannya ke depan, dan `jobs` menampilkan daftar. Proses yang dimulai dari shell biasanya ikut berhenti saat sesi ditutup kecuali dijalankan dengan `nohup`, `setsid`, atau di bawah manajer layanan seperti systemd. Untuk layanan jangka panjang, systemd adalah pilihan yang benar karena menangani restart dan log.

`nice` dan `renice` mengatur prioritas penjadwalan, berguna saat backup atau kompresi besar tidak boleh mengalahkan layanan interaktif.

```bash
nice -n 10 tar -czf /tmp/arsip.tgz /srv/data
renice 10 -p <PID>
```

## Pola diagnosis singkat

Saat ada proses bermasalah, urutannya: temukan PID dengan `ps` atau `pgrep`, cek pemilik dan status, lihat log layanan, kirim `SIGTERM`, tunggu, baru pertimbangkan `SIGKILL`. Sebelum mematikan, catat perintah lengkap dan jam kejadian agar bisa direkonstruksi. Jangan menebak; baca `/proc/<PID>/cmdline` atau `systemctl status` untuk memastikan Anda mematikan proses yang benar.

## Daftar periksa praktik

- Setiap layanan berjalan sebagai pengguna khusus.
- Kunci privat dan file konfigurasi rahasia memakai mode `600` atau `640`.
- `sudoers` diedit dengan `visudo`, tanpa aturan `ALL` yang tidak perlu.
- Proses dihentikan dengan `SIGTERM` lebih dulu.
- Layanan jangka panjang dikelola systemd, bukan `nohup` yang terlupakan.
