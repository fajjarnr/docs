# Memperoleh Akses Superuser

Hampir semua pekerjaan administrasi, dari memasang paket sampai membaca log yang dilindungi, menuntut hak lebih tinggi daripada akun sehari-hari. Di RHEL 9 ada dua jalur untuk mendapatkannya: `su` dan `sudo`. Keduanya berujung pada akun `root`, tetapi cara meminta hak, lingkungan yang dipakai, dan jejak yang ditinggalkan berbeda. Memilih jalur yang tepat adalah bagian dari keamanan sistem, bukan sekadar soal kenyamanan.

## Mengapa root begitu kuat

`root` adalah superuser dengan UID 0. Haknya menembus pemeriksaan izin filesystem normal, sehingga ia bisa mengubah file sistem, memasang atau menghapus perangkat lunak, serta mengelola direktori yang tertutup bagi user biasa. Sebagian besar perangkat keras juga berada di bawah kendalinya. Ada pengecualian: user biasa boleh memasang, melepas, dan mengelola perangkat lepas seperti USB, tetapi pengelolaan hard disk secara default tetap menjadi urusan root.

Kekuasaan itu sebanding dengan risikonya. Root bisa menghapus file dan direktori, mencabut akun, atau memasang pintu belakang. Bila akun ini jatuh ke tangan orang lain, kendali administratif bisa hilang. Karena itu Red Hat menyarankan administrator tetap login sebagai user biasa dan menaikkan hak hanya saat dibutuhkan, lewat `su`, `sudo`, atau PolicyKit. Kebiasaan lama dari Windows, login sebagai `Administrator` lokal untuk bekerja sehari-hari, kini tidak disarankan; polanya di Linux sama.

Alasan praktisnya mudah dilihat. Saat Anda login sebagai root, seluruh lingkungan desktop ikut berjalan dengan hak administratif. Celah yang seharusnya hanya mengancam satu akun user bisa berubah menjadi kompromi seluruh sistem. Satu salah ketik pada perintah destruktif juga tidak mendapat perlindungan dari permission.

## Berpindah akun dengan su

`su` memindahkan sesi ke akun lain. Jika dipanggil dari user biasa, Anda harus memasukkan password akun tujuan; bila yang memanggil root, password tidak diminta. Tanpa argumen nama, `su` maupun `su -` menuju root.

```console
[dimas@host ~]$ su - sinta
Password: kata-sandi-sinta
[sinta@host ~]$
[dimas@host ~]$ su -
Password: kata-sandi-root
[root@host ~]#
```

Perbedaan penting ada pada tanda dash. `su` membuka non-login shell dan mempertahankan setting lingkungan user asal. `su -` membuka login shell, menjalankan skrip login tujuan, serta menyiapkan `HOME`, `PATH`, dan direktori kerja seolah Anda baru login sebagai user itu. Untuk pekerjaan administrasi, `su -`lah yang biasa dipakai agar lingkungannya bersih dan sesuai akun tujuan. Rinciannya ada di man page `bash`(1).

Ada pula `su -c` untuk menjalankan satu program atas nama user lain tanpa masuk ke shell-nya, mirip utilitas `runas` di Windows. Gunakan `info su` bila perlu melihat pilihan lainnya.

## Menjalankan perintah dengan sudo

`sudo` berbeda dari `su`: ia meminta password Anda sendiri, bukan password root. Ada konfigurasi di mana root tidak memiliki password yang valid, sehingga login langsung dan `su` interaktif tertutup, tetapi `sudo` tetap bisa dipakai. Hak yang diberikan juga diatur per perintah, bukan sekadar "menjadi root untuk semuanya".

Perbandingan ketiga bentuk itu:

| Aspek | `su` | `su -` | `sudo` |
| --- | --- | --- | --- |
| Akun yang dipakai | User tujuan | User tujuan | Per perintah yang dijalankan |
| Lingkungan | Milik user asal | Milik user tujuan | Milik user asal |
| Password yang diminta | User tujuan | User tujuan | User yang menjalankan |
| Hak | Sama seperti user tujuan | Sama seperti user tujuan | Sesuai konfigurasi |
| Jejak aktivitas | Hanya perintah `su` | Hanya perintah `su` | Setiap perintah yang dijalankan |

Misalkan aturan mengizinkan `dimas` menjalankan `usermod` sebagai root. Ia bisa mengunci akun `sinta` dengan `sudo usermod -L sinta`, tetapi `su - sinta` tetap gagal karena ia tidak mengetahui password `sinta`. Bila perintah tidak diizinkan, bash menolak, mencatat percobaan, dan secara default mengirim surel ke root:

```console
[sinta@host ~]$ sudo tail /var/log/secure
[sudo] password for sinta: kata-sandi-sinta
sinta is not in the sudoers file.  This incident will be reported.
```

Satu keuntungan lagi: sudo mencatat semua perintah yang dijalankan ke `/var/log/secure`, lengkap dengan user, terminal, direktori kerja, dan perintahnya.

```console
Mar  9 20:45:46 host sudo[2577]:  dimas : TTY=pts/0 ; PWD=/home/dimas ; USER=root ; COMMAND=/sbin/usermod -L sinta
```

Sejak RHEL 7, anggota grup `wheel` boleh menjalankan perintah apa pun sebagai user mana pun, termasuk root, memakai password sendiri. Jika Anda mewarisi sistem dengan kebiasaan RHEL 6 atau lebih lama, periksa kembali aturan `wheel`: dulu grup ini tidak diberi hak khusus secara default, jadi pemakaian nonstandar harus diperbarui agar user yang tidak berhak tidak mendadak memperoleh akses administratif.

## Shell root lewat sudo

`sudo -i` membuka shell interaktif root lengkap dengan skrip login dan lingkungan root. `sudo -s` juga membuka shell root, tetapi tanpa skrip login interaktif itu. Setelah selesai, ketik `exit` untuk kembali.

```bash
sudo -i
sudo -s
id
exit
```

Alur ini sering dipakai pada instance cloud: login lewat SSH dengan kunci publik sebagai `ec2-user`, lalu `sudo -i` masuk ke shell root tanpa perlu mengetahui password root. Pemeriksaan hak dan cache autentikasi memakai `sudo -l`, `sudo -k` untuk menghapus cache, dan `sudo -v` untuk memperbaruinya. Secara default sudo mengingat autentikasi beberapa menit per terminal.

```bash
sudo -l
sudo -l -U dimas
sudo -k
sudo -v
sudo -u chrony id
```

`sudo -u <user>` menjalankan perintah atas nama akun lain tanpa meminta password akun tersebut. Output `sudo -l` dan `sudo -u chrony id` misalnya:

```text
$ sudo -l
User dimas may run the following commands on workstation:
    (ALL) ALL
$ sudo -u chrony id
uid=995(chrony) gid=993(chrony) groups=993(chrony)
```

## Menyusun aturan sudo

File utamanya adalah `/etc/sudoers`. Sunting hanya dengan `visudo`, karena perintah itu mengunci file saat diedit dan memeriksa sintaks sebelum menyimpan. Baris bawaan yang memberi hak kepada `wheel` terlihat seperti ini:

```text
%wheel        ALL=(ALL:ALL)       ALL
```

Artinya: `%wheel` adalah grup yang dikenakan aturan; `ALL` pertama berlaku di host mana pun yang memuat file ini; `(ALL:ALL)` mengizinkan perintah dijalankan sebagai user mana pun dan grup mana pun; `ALL` terakhir mengizinkan perintah apa pun.

`/etc/sudoers` secara default menyertakan isi direktori `/etc/sudoers.d/`, sehingga hak bisa ditambah atau dicabut hanya dengan menaruh atau menghapus satu file di sana. Beberapa contoh:

```text
dimas         ALL=(ALL)       ALL
%group01      ALL=(ALL)       ALL
%games ALL=(operator) /bin/id
ansible       ALL=(ALL)       NOPASSWD: ALL
```

Baris ketiga hanya mengizinkan anggota `games` menjalankan `/bin/id` sebagai `operator`. Baris keempat menghapus kewajiban password, pola yang umum pada instance cloud, VM, dan sistem provisioning; akun yang mendapatkannya harus dilindungi ketat, misalnya dengan autentikasi kunci SSH. Image AMI resmi RHEL di AWS bahkan mengunci password `root` dan `ec2-user`, lalu memakai baris `ec2-user ALL=(ALL) NOPASSWD: ALL` di akhir sudoers. Konfigurasi berikutnya bisa mengembalikan kewajiban password atau mengetatkan aturan.

Di sistem latihan, drop-in dibuat dengan `visudo -f`:

```bash
sudo visudo -f /etc/sudoers.d/ops
sudo chmod 0440 /etc/sudoers.d/ops
sudo visudo -c
```

Nama file di `/etc/sudoers.d/` tidak boleh memuat titik atau berakhir dengan `~`; pemiliknya harus root dan modenya `0440`. Aturan sebaiknya sesempit mungkin:

```text
Cmnd_Alias OPS_STATUS = /usr/bin/systemctl status sshd --no-pager, /usr/bin/journalctl -u sshd -n 50 --no-pager
%ops ALL=(root) OPS_STATUS
```

Wildcard seperti `/usr/bin/systemctl *` praktis sama dengan root penuh, jadi hindari. `NOPASSWD` hanya untuk otomasi yang benar-benar terkendali.

> [!WARNING]
> Kesalahan sintaks di `/etc/sudoers` atau `/etc/sudoers.d/` dapat mencabut akses sudo semua user. Pertahankan sesi root yang masih terbuka saat mengedit, gunakan `visudo`, dan uji dengan `sudo visudo -c`.

## Melacak jejak sudo

Pesan sudo masuk ke `/var/log/secure` dan ke journal. Periksa perintah yang dijalankan saat mengaudit perubahan atau menyelidiki aktivitas yang tidak dikenal.

```bash
sudo journalctl _COMM=sudo -n 20 --no-pager
sudo grep sudo /var/log/secure | tail -n 10
```

> [!TIP]
> Untuk menulis ke file milik root saat memakai `sudo`, alihkan output ke `sudo tee`. Bentuk `sudo perintah > /etc/file` gagal karena redirection dijalankan oleh shell Anda sebelum sudo aktif.

## Referensi

Man page `su`(1), `sudo`(8), `visudo`(8), dan `sudoers`(5). Untuk persona proses, lihat `info libc persona` bagian 30.2; paket `glibc-doc` harus terpasang agar node itu tersedia.

## Checklist

- [ ] Menggunakan `sudo` untuk perintah administratif dan menghindari login langsung sebagai root.
- [ ] Menjalankan `sudo -i`, `sudo -u <user>`, `sudo -l`, dan `sudo -k` sesuai kebutuhan.
- [ ] Mengelola aturan sudo lewat `visudo` dan drop-in di `/etc/sudoers.d/` dengan mode `0440`.
- [ ] Membatasi perintah yang didelegasikan dan menghindari wildcard luas.
- [ ] Memeriksa log sudo di journal atau `/var/log/secure`.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Guided Exercise: Akses Superuser](/system-administration/041-guided-exercise-akses-superuser), dan [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal).
