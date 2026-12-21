# Kebijakan Password dan Delegasi sudo

Setelah akun dan grup dibuat, dua pertanyaan berikutnya adalah bagaimana kredensial dijaga dan siapa boleh menjalankan perintah administratif. Di RHEL 9, keduanya diatur dengan file teks yang dapat diaudit: kebijakan password di `/etc/login.defs` dan PAM, serta delegasi sudo di `/etc/sudoers` dan `/etc/sudoers.d/`.

## Kebijakan password dengan login.defs dan chage

`/etc/login.defs` menyimpan nilai default yang dipakai `useradd` dan `chage` saat akun baru dibuat. Parameter pentingnya adalah `PASS_MAX_DAYS`, `PASS_MIN_DAYS`, `PASS_WARN_AGE`, dan `ENCRYPT_METHOD`. Di RHEL 9, metode default umumnya `SHA512`.

```bash
grep -E '^PASS_|^ENCRYPT_METHOD' /etc/login.defs
chage -l rani
chage -M 90 -m 1 -W 14 rani
chage -d 0 rani
passwd -S rani
```

Perubahan di `/etc/login.defs` hanya berlaku untuk akun yang dibuat setelahnya. Akun lama harus disesuaikan dengan `chage`. Opsi `-d 0` memaksa user mengganti password pada login berikutnya, berguna untuk password awal yang dikirim lewat jalur terpisah.

Kebijakan lockout setelah percobaan gagal diatur PAM, bukan `login.defs`. Di RHEL 9 fitur `faillock` dapat diaktifkan lewat `authselect`, lalu statusnya diperiksa dengan `faillock --user rani`.

## Autentikasi dengan authselect

RHEL 9 mengelola konfigurasi PAM dan layanan identitas melalui `authselect`, bukan dengan mengedit file di `/etc/pam.d/` secara manual. Profil menentukan sumber identitas, sedangkan fitur menambahkan perilaku seperti pembuatan home directory otomatis atau sudo melalui SSSD. Konsep akun lokal dijelaskan di [Konsep User dan Grup Lokal](/system-administration/030-konsep-user-dan-grup).

```bash
authselect list
sudo authselect current
sudo authselect select sssd with-mkhomedir --force
sudo authselect check
```

Contoh output (nilai dapat berbeda):

```text
$ sudo authselect current
Profile ID: sssd
Enabled features:
- with-mkhomedir
$ sudo authselect check
Current configuration is valid.
```

Fitur `with-mkhomedir` membutuhkan paket `oddjob-mkhomedir`; pasang dengan `sudo dnf install oddjob-mkhomedir` bila belum ada. Opsi `--force` menimpa konfigurasi yang tidak dikelola `authselect` dan membuat cadangan otomatis di `/var/lib/authselect/backups/`. Daftar cadangan dapat dilihat dengan `sudo authselect backup-list` dan dikembalikan dengan `sudo authselect backup-restore <nama>`.

> [!WARNING]
> Jangan mengedit file PAM di `/etc/pam.d/` atau `/etc/authselect/` secara manual. `authselect check` akan menandai konfigurasi yang menyimpang; gunakan `authselect select` dan pertahankan cadangan sebelum mengubah profil.

## Mengunci akun dan merotasi kredensial

`passwd -l` memberi tanda kunci pada hash password, dan `passwd -u` membukanya kembali. Ini tidak memblokir login dengan kunci SSH, karena autentikasi kunci tidak memakai password. Untuk menonaktifkan akun sepenuhnya, gabungkan dengan masa berlaku akun.

```bash
passwd -l rani
passwd -u rani
chage -E 0 rani
chage -E -1 rani
usermod -s /sbin/nologin rani
```

`chage -E 0` membuat akun kedaluwarsa sejak 1 Januari 1970 sehingga login ditolak, termasuk lewat SSH. Nilai `-1` mencabut masa berlaku. Untuk akun layanan, shell `/sbin/nologin`, password terkunci, dan masa berlaku yang jelas lebih aman daripada akun yang dibiarkan aktif tanpa pemilik.

> [!WARNING]
> `passwd -l` mengunci password tetapi tidak memblokir login dengan kunci SSH. Gunakan `chage -E 0` bila akun harus ditolak sepenuhnya.

## Delegasi sudo lewat file drop-in

Jangan menambahkan aturan ke `/etc/sudoers` utama jika bisa dihindari. Buat file terpisah di `/etc/sudoers.d/` dengan nama tanpa titik di akhir, pemilik root, dan mode `0440`. Edit memakai `visudo -f` agar sintaks diperiksa sebelum disimpan.

> [!WARNING]
> Jangan mengedit `/etc/sudoers` atau file di `/etc/sudoers.d/` dengan editor biasa. Kesalahan sintaks dapat mencabut akses sudo; gunakan `visudo -f` dan validasi dengan `visudo -c`.

> [!TIP]
> Simpan cadangan aturan sudo di luar `/etc/sudoers.d/`, misalnya di `/root/`, karena sudo mengabaikan nama file yang mengandung titik di direktori tersebut. Praktik delegasi sudo ada di [Lab 07: Tim Operasi dan Delegasi sudo](/system-administration/034-lab-07-delegasi-sudo).

```bash
sudo visudo -f /etc/sudoers.d/ops
sudo chmod 0440 /etc/sudoers.d/ops
sudo visudo -c
sudo -l -U rani
```

Isi file mendefinisikan perintah yang diizinkan untuk grup `ops`:

```text
Cmnd_Alias OPS_SERVICE = /usr/bin/systemctl status nginx, /usr/bin/systemctl restart nginx
Cmnd_Alias OPS_LOG = /usr/bin/journalctl -u nginx -n 100 --no-pager

%ops ALL=(root) OPS_SERVICE, OPS_LOG
```

Batasi daftar perintah seketat mungkin. Wildcard argumen seperti `/usr/bin/systemctl *` praktis memberi akses ke hampir semua unit, termasuk layanan yang bisa dipakai menaikkan hak. Jika butuh beberapa unit, daftarkan satu per satu, atau buat skrip pembungkus milik root dengan argumen yang divalidasi di dalam skrip.

Hindari `NOPASSWD` kecuali untuk otomasi yang benar-benar terkendali. Tanpa itu, sudo meminta password user sendiri dan mencatat kejadian di log. Selalu uji aturan dari identitas user biasa:

```bash
id rani
sudo -u rani sudo -l
sudo -u rani sudo /usr/bin/systemctl status nginx
```

## Audit perubahan akun dan sudo

Kebijakan yang tidak diperiksa cepat atau lambat akan menyimpang. Tetapkan jadwal peninjauan: daftar akun dengan UID 1000 ke atas, keanggotaan grup istimewa, aturan sudo, dan akun yang tidak pernah login.

```bash
getent passwd | awk -F: '$3 >= 1000 && $3 < 65534 {print $1}'
getent group wheel ops
grep -R . /etc/sudoers.d/
journalctl -t sudo -n 50
ausearch -m ADD_USER -m DEL_USER -m USER_CHAUTHTOK -ts today 2>/dev/null
last -n 10
```

`journalctl -t sudo` menunjukkan perintah yang dijalankan lewat sudo. `ausearch` memerlukan `auditd` aktif; jika belum, catat bahwa bukti perubahan akun hanya tersedia dari `/var/log/secure` dan log sudo. `last` membantu melihat login terakhir, meskipun bukan bukti lengkap.

## Ringkasan

- Atur default password di `/etc/login.defs`, lalu sesuaikan akun lama dengan `chage`.
- Kunci password dengan `passwd -l`, dan pakai `chage -E 0` untuk menonaktifkan akun sepenuhnya.
- Delegasikan sudo lewat file di `/etc/sudoers.d/`, batasi perintah, dan validasi dengan `visudo -c`.
- Tinjau akun, keanggotaan grup, aturan sudo, dan log secara berkala.

Pelajaran terkait: [Konsep User dan Grup Lokal](/system-administration/030-konsep-user-dan-grup), [Mengelola Akun dan Password](/system-administration/031-mengelola-akun-dan-password), dan [Lab 07: Tim Operasi dan Delegasi sudo](/system-administration/034-lab-07-delegasi-sudo).
