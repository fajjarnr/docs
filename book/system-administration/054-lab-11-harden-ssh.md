# Lab 11: Hardening dan Uji Akses SSH

Lab ini membatasi akses SSH dengan drop-in: root tidak boleh login langsung, password tidak diterima, dan hanya grup tertentu yang boleh masuk. Karena perubahan ini bisa mengunci administrator, seluruh latihan wajib dilakukan di lab VM dengan snapshot dan akses konsol.

## Tujuan

- Menulis drop-in `sshd_config` yang membatasi login root dan password.
- Membatasi user yang boleh login dengan `AllowGroups`.
- Memvalidasi konfigurasi sebelum reload dan menguji akses lewat sesi baru.
- Menyiapkan rollback tanpa menutup sesi lama.

## Prasyarat dan Kesiapan

- Lab VM RHEL 9 dengan akses konsol hypervisor yang sudah diuji.
- Snapshot bernama `sebelum-lab-11` dibuat sebelum perubahan.
- Autentikasi kunci untuk user non-root dengan hak `sudo` sudah berhasil (lihat Guided Exercise 11). Siapkan juga user cadangan di grup yang sama bila memungkinkan.
- Satu sesi SSH ke VM tetap terbuka selama seluruh latihan.

Catat konfigurasi efektif saat ini dan daftar drop-in yang ada:

```bash
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|kbdinteractiveauthentication|allowusers|allowgroups'
sudo ls -l /etc/ssh/sshd_config.d/
```

## Tugas

1. Buat grup `sshusers` dan masukkan user uji Anda, misalnya `budi`. Pastikan systemd login baru akan membawa grup tersebut (periksa dengan `id budi` setelah login ulang atau di sesi baru).
2. Buat file drop-in `/etc/ssh/sshd_config.d/01-hardening-lab.conf` berisi direktif berikut: `PermitRootLogin no`, `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PubkeyAuthentication yes`, dan `AllowGroups sshusers`. Jika server memakai cloud-init dan ada drop-in lain yang menyentuh direktif sama, periksa urutan nama file karena nilai pertama yang berlaku.
3. Validasi dengan `sudo sshd -t`. Jika ada kesalahan, perbaiki sebelum melanjutkan. Lalu periksa nilai efektif dengan `sudo sshd -T` untuk direktif di atas.
4. Muat ulang konfigurasi dengan `sudo systemctl reload sshd`. Jangan memakai `restart` karena sesi yang sedang terbuka tidak perlu diputus.
5. Tanpa menutup sesi lama, buka sesi baru dan uji:
   - Login sebagai user yang ada di `sshusers` dengan kunci harus berhasil dan bisa menjalankan `sudo`.
   - Login root harus ditolak.
   - Login user dengan `PubkeyAuthentication=no` dan `PreferredAuthentications=password` harus ditolak dengan pesan yang menyebut `publickey`.
   - Jika ada user uji di luar `sshusers`, login user itu harus ditolak.
6. Periksa log `sudo journalctl -u sshd -n 40 --no-pager` dan temukan bukti login kunci yang berhasil serta penolakan yang diuji.

## Kriteria Keberhasilan

- Drop-in ada, `sshd -t` sukses, dan `sshd -T` menunjukkan `permitrootlogin no`, `passwordauthentication no`, `pubkeyauthentication yes`, dan `allowgroups sshusers`.
- Sesi baru sebagai user di `sshusers` berhasil dengan kunci dan mendapat hak `sudo`.
- Login root dan login dengan metode password ditolak.
- Sesi lama tetap terbuka selama pengujian; tidak ada restart `sshd`.
- Hasil perintah uji dan potongan log dicatat.

## Rollback

Jika sesi baru gagal padahal sesi lama masih terbuka, segera pulihkan lewat sesi lama: hapus atau perbaiki drop-in, jalankan `sudo sshd -t`, lalu `sudo systemctl reload sshd`, dan uji login baru lagi sebelum menutup sesi lama. Jika semua sesi SSH hilang, login lewat konsol hypervisor atau kembalikan snapshot `sebelum-lab-11`. Setelah latihan selesai, hapus drop-in atau sesuaikan dengan kebijakan lab, lalu pastikan login kunci masih bekerja sebelum menutup sesi terakhir.
