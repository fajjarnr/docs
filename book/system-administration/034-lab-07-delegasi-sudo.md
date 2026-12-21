# Lab 07: Tim Operasi dan Delegasi sudo

Lab ini mensimulasikan pembentukan tim operasi kecil di server RHEL 9. Anda merancang grup, akun, kebijakan password, aturan sudo sesuai peran, lalu membuktikan aksesnya bekerja dan menuliskan prosedur offboarding. Lab ini menggabungkan konsep dari [Mengelola Akun dan Password](/system-administration/031-mengelola-akun-dan-password), [Kebijakan Password dan Delegasi sudo](/system-administration/032-kebijakan-password-dan-sudo), dan [Guided Exercise 07: Membuat dan Mengelola Akun](/system-administration/033-guided-exercise-07-user).

## Tujuan dan prasyarat

Selesaikan lab di mesin virtual dengan snapshot terbaru. Anda memerlukan akses sudo, tidak memerlukan layanan tambahan, dan akan membuat akun sementara. Jangan menjalankan perubahan serupa di server produksi tanpa perubahan terkendali. Tujuan lab: membangun tim `ops-team` berisi tiga user, memberi delegasi sudo terbatas per peran, menerapkan masa berlaku password, dan memverifikasi pembersihan akun.

## Skenario dan tugas

Buat grup `ops-team` dan tiga akun: `adminops` untuk administrator yang boleh mengelola layanan, `helpdesk` untuk petugas yang hanya boleh membaca status dan log, serta `magang` yang boleh login tetapi tidak punya hak sudo. Semua user memakai shell bash, home directory, dan password awal yang harus diganti pada login pertama.

Persyaratan yang harus dipenuhi:

- Password wajib diganti setiap 90 hari, peringatan H-14, dan akun `magang` kedaluwarsa dalam 30 hari.
- `adminops` boleh menjalankan `systemctl status`, `start`, `restart` untuk `sshd` dan `chronyd`, serta `journalctl -u sshd` dan `journalctl -u chronyd` tanpa akses ke file lain.
- `helpdesk` hanya boleh menjalankan `systemctl status` dan `journalctl` untuk kedua layanan tersebut.
- Aturan sudo disimpan sebagai drop-in di `/etc/sudoers.d/` dengan mode `0440`, divalidasi `visudo -c`, dan tidak mengubah `/etc/sudoers` utama.
- Password awal semua user diatur sehingga wajib diganti pada login pertama.

Gunakan `visudo -f` untuk membuat file aturan dan `chage` untuk kebijakan masa berlaku. Uji dampak perintah sebelum memasukkan aturan, terutama cakupan argumen yang diizinkan.

## Verifikasi dan bukti

Kumpulkan bukti berikut sebagai keluaran terminal atau catatan:

```bash
getent group ops-team
id adminops helpdesk magang
chage -l magang
ls -l /etc/sudoers.d/
visudo -c
sudo -l -U adminops
sudo -l -U helpdesk
sudo -l -U magang
```

Contoh output (nilai dapat berbeda):

```text
$ sudo -l -U helpdesk
User helpdesk may run the following commands on lab01:
    (root) /usr/bin/systemctl status sshd
    (root) /usr/bin/systemctl status chronyd
    (root) /usr/bin/journalctl -u sshd
    (root) /usr/bin/journalctl -u chronyd
```

> [!WARNING]
> Jangan menguji aturan sudo baru langsung di produksi. Validasi dengan `sudo visudo -c` dan buktikan dari identitas user di lab virtual sebelum menyalin aturan.

Uji akses nyata dengan login sebagai tiap user (`su - <user>`) lalu menjalankan `sudo -l`, atau periksa aturan memakai `sudo -l -U <user>`. Pastikan `adminops` bisa menjalankan `sudo systemctl status sshd`, sedangkan `helpdesk` dan `magang` ditolak untuk `systemctl restart sshd` dan `sudo cat /etc/shadow`. Kriteria berhasil: aturan hanya mengizinkan perintah yang tercantum, tidak ada akses baca ke `/etc/shadow` atau file sensitif lain, dan semua akun memiliki ages password yang benar.

## Offboarding dan tantangan

Tulis prosedur offboarding singkat dalam catatan lab: kunci akun, cari proses dan file milik user, periksa entri sudo, salin data yang masih dibutuhkan, lalu hapus akun dengan `userdel -r`. Periksa juga apakah ada aturan drop-in yang masih menyebut nama user.

Sebagai tantangan, buat skrip pembungkus milik root di `/usr/local/sbin/cek-layanan` yang hanya menerima argumen `sshd` atau `chronyd`, lalu ganti aturan sudo `helpdesk` agar memanggil skrip itu. Jelaskan mengapa pendekatan ini lebih sulit disalahgunakan daripada memberi wildcard `systemctl *`.

> [!TIP]
> Simpan snapshot VM sebelum mengubah keanggotaan grup dan aturan sudo agar kondisi awal mudah dipulihkan.

## Pembersihan

Kembalikan mesin ke kondisi sebelum lab:

> [!CAUTION]
> Pembersihan memakai `sudo rm` dan `sudo userdel -r` yang menghapus file akun. Pastikan semua data lab sudah dicatat sebelum menjalankannya.

```bash
sudo rm /etc/sudoers.d/ops-team
sudo userdel -r adminops
sudo userdel -r helpdesk
sudo userdel -r magang
sudo groupdel ops-team
sudo visudo -c
```

Jika ada user yang masih memiliki proses berjalan, hentikan dulu atau logout sesinya sebelum `userdel`. Setelah selesai, pastikan `getent passwd adminops` tidak mengembalikan hasil dan tidak ada file tersisa di `/etc/sudoers.d/`.

Pelajaran terkait: [Mengelola Akun dan Password](/system-administration/031-mengelola-akun-dan-password), [Kebijakan Password dan Delegasi sudo](/system-administration/032-kebijakan-password-dan-sudo), dan [Guided Exercise 07: Membuat dan Mengelola Akun](/system-administration/033-guided-exercise-07-user).
