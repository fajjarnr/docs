# Memperoleh Akses Superuser

Tugas administratif seperti mengubah konfigurasi layanan, memasang paket, dan membaca log terlindungi memerlukan hak superuser. Di RHEL 9, akses ini diberikan dengan `su` atau `sudo`. `sudo` lebih disukai karena memberi hak per perintah, memakai password user sendiri, dan mencatat setiap penggunaan.

## Root dan batas haknya

User `root` memiliki UID 0 dan melewati banyak pemeriksaan permission. Login langsung sebagai root berisiko: satu salah ketik dapat merusak sistem, dan aktivitas tidak dapat ditelusuri ke individu. Gunakan root hanya untuk pekerjaan yang benar-benar membutuhkan sesi penuh, dan gunakan `sudo` untuk perintah biasa.

## su dan sudo

`su -` berpindah ke root dan meminta password root, lalu memuat environment login penuh. `su - rani` berpindah ke user lain dengan password user tujuan. Sebaliknya, `sudo` menjalankan satu perintah sebagai root dan meminta password Anda sendiri, bukan password root.

```bash
sudo systemctl restart sshd
sudo tail -n 20 /var/log/secure
sudo -i
sudo -u chrony id
```

`sudo -i` membuka shell interaktif sebagai root. `sudo -u <user>` menjalankan perintah atas nama user lain. Setelah selesai dengan shell root, ketik `exit` untuk kembali. `sudo -l` menampilkan aturan yang berlaku bagi Anda, `sudo -k` menghapus cache autentikasi sudo, dan `sudo -v` memperbarui cache tersebut. Secara default sudo mengingat autentikasi beberapa menit per terminal.

Contoh output (nilai dapat berbeda):

```text
$ sudo -l
User rani may run the following commands on workstation:
    (ALL) ALL
$ sudo -u chrony id
uid=995(chrony) gid=993(chrony) groups=993(chrony)
```

## Kebijakan sudo dan visudo

Kebijakan sudo disimpan di `/etc/sudoers` dan file drop-in di `/etc/sudoers.d/`. Baris aturan memiliki bentuk `user host=(runas) command`. Konfigurasi default RHEL 9 mengizinkan anggota grup `wheel` menjalankan semua perintah sebagai root.

Jangan mengedit file sudoers dengan editor biasa. Gunakan `visudo` untuk file utama atau `visudo -f` untuk drop-in, karena `visudo` memeriksa sintaks sebelum menyimpan. Nama file drop-in tidak boleh mengandung titik (`.`) atau berakhiran tilde (`~`), pemiliknya harus root, dan mode-nya `0440`.

```bash
sudo visudo -f /etc/sudoers.d/ops
sudo chmod 0440 /etc/sudoers.d/ops
sudo visudo -c
sudo -l -U rani
```

Contoh aturan terbatas untuk grup `ops`:

```text
Cmnd_Alias OPS_STATUS = /usr/bin/systemctl status sshd --no-pager, /usr/bin/journalctl -u sshd -n 50 --no-pager
%ops ALL=(root) OPS_STATUS
```

Batasi daftar perintah seketat mungkin. Wildcard argumen seperti `/usr/bin/systemctl *` hampir sama dengan akses root penuh. Hindari `NOPASSWD` kecuali untuk otomasi terkendali.

> [!WARNING]
> Kesalahan sintaks di `/etc/sudoers` atau `/etc/sudoers.d/` dapat mencabut akses sudo semua user. Pertahankan sesi root yang masih terbuka saat mengedit, gunakan `visudo`, dan uji dengan `sudo visudo -c`.

## Mencatat aktivitas sudo

Setiap pemakaian sudo dicatat. Di RHEL 9, pesan sudo masuk ke `/var/log/secure` dan journal. Periksa perintah yang dijalankan untuk audit atau saat memeriksa perubahan yang tidak dikenal.

```bash
sudo journalctl _COMM=sudo -n 20 --no-pager
sudo grep sudo /var/log/secure | tail -n 10
```

> [!TIP]
> Untuk menulis ke file milik root saat memakai `sudo`, alihkan output ke `sudo tee`. Bentuk `sudo perintah > /etc/file` gagal karena redirection dijalankan oleh shell Anda sebelum sudo aktif.

## Checklist

- [ ] Menggunakan `sudo` untuk perintah administratif dan menghindari login langsung sebagai root.
- [ ] Menjalankan `sudo -i`, `sudo -u <user>`, `sudo -l`, dan `sudo -k` sesuai kebutuhan.
- [ ] Mengelola aturan sudo lewat `visudo` dan drop-in di `/etc/sudoers.d/` dengan mode `0440`.
- [ ] Membatasi perintah yang didelegasikan dan menghindari wildcard luas.
- [ ] Memeriksa log sudo di journal atau `/var/log/secure`.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Guided Exercise: Akses Superuser](/system-administration/041-guided-exercise-akses-superuser), dan [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal).
