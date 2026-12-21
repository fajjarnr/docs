# Menjelaskan dan Memeriksa Paket RPM

RPM adalah format paket dan database yang mencatat setiap file yang dipasang di RHEL 9. Sebelum memasang atau menghapus software, administrator perlu membaca isi database RPM untuk mengetahui paket apa yang terpasang, file apa yang dimilikinya, dan apakah file tersebut masih sesuai dengan aslinya. Pelajaran ini berfokus pada query dan verifikasi RPM.

## Peran RPM dalam RHEL

Setiap paket berisi metadata nama, versi, rilis, arsitektur, dependensi, skrip instalasi, serta daftar file. Saat paket dipasang, RPM mencatat kepemilikan file dan checksum ke database di `/var/lib/rpm`. DNF memakai database ini untuk menghitung dependensi, sedangkan `rpm` dapat membacanya tanpa koneksi ke repositori.

Format nama paket yang umum adalah `nama-versi-rilis.arsitektur`, misalnya `openssh-server-8.7p1-34.el9.x86_64`. Bagian `el9` menunjukkan target RHEL 9 dan `x86_64` menunjukkan arsitektur. Query RPM cocok untuk investigasi lokal, sedangkan pemasangan dan pembaruan sebaiknya selalu lewat DNF agar dependensi terselesaikan.

## Query dasar paket terpasang

Gunakan `rpm -q` untuk memeriksa paket dan `rpm -qi` untuk membaca informasinya:

```bash
rpm -q openssh-server
rpm -qi openssh-server
rpm -qa | grep openssh
rpm -q --provides openssh-server
rpm -q --requires openssh-server
```

`rpm -qa` mendaftar semua paket terpasang. Untuk mencari paket sebelum dipasang, gunakan `dnf search` atau `dnf info` karena `rpm` hanya membaca database lokal.

Contoh output (nilai dapat berbeda):

```text
$ rpm -q openssh-server
openssh-server-8.7p1-34.el9.x86_64
$ rpm -qi openssh-server | head -5
Name        : openssh-server
Version     : 8.7p1
Release     : 34.el9
Architecture: x86_64
Install Date: Mon 21 Dec 2026 09:14:02 AM WIB
```

## Menelusuri file dan pemiliknya

`rpm -ql` menampilkan seluruh file milik paket, sedangkan `rpm -qf` menjawab pertanyaan sebaliknya: paket mana yang memiliki sebuah file. `-qc` membatasi hasil ke file konfigurasi dan `-qd` ke dokumentasi.

```bash
rpm -ql openssh-server | head -20
rpm -qc openssh-server
rpm -qf /etc/ssh/sshd_config
rpm -qf "$(command -v sshd)"
```

Contoh output (nilai dapat berbeda):

```text
$ rpm -qf /etc/ssh/sshd_config
openssh-server-8.7p1-34.el9.x86_64
$ rpm -qc openssh-server
/etc/ssh/sshd_config
/etc/sysconfig/sshd
```

Jika sebuah file tidak dimiliki paket mana pun, `rpm -qf` akan melaporkan `file ... is not owned by any package`. Itu petunjuk bahwa file dibuat manual, berasal dari sumber lain, atau paketnya sudah dihapus.

## Memverifikasi integritas file

`rpm -V` membandingkan ukuran, checksum, izin, kepemilikan, dan waktu modifikasi setiap file dengan catatan RPM. Hasil kosong berarti semua file cocok. Baris berisi kode seperti `S.5....T.` menandai jenis perbedaan yang ditemukan.

```bash
sudo rpm -V openssh-server
echo "exit code: $?"
```

Verifikasi ini berguna setelah perubahan konfigurasi atau untuk mendeteksi biner yang berubah. File di `/etc` memang wajar berubah ketika dikonfigurasi, sedangkan perubahan pada biner di `/usr/bin` patut diselidiki. Perintah ini bukan antivirus; ia hanya menunjukkan ketidakcocokan terhadap database paket.

## Kunci GPG dan paket tepercaya

Paket resmi Red Hat ditandatangani dengan kunci GPG. Kunci publik tersimpan di `/etc/pki/rpm-gpg/` dan diimpor ke database RPM sebagai `gpg-pubkey`. DNF memeriksa tanda tangan sebelum memasang bila `gpgcheck=1`.

```bash
rpm -qa 'gpg-pubkey*'
rpm -qi 'gpg-pubkey*' | head -10
```

Jangan menghapus kunci verifikasi atau mematikan `gpgcheck` untuk melewati error. Jika tanda tangan gagal, periksa apakah kunci resmi sudah diimpor dan apakah repositori yang dipakai memang sah. Jangan mengedit database RPM secara manual; gunakan DNF untuk setiap perubahan paket.

## Checklist

- [ ] Nama, versi, rilis, dan arsitektur paket dipahami.
- [ ] `rpm -ql`, `rpm -qf`, dan `rpm -qc` dipakai untuk menelusuri file.
- [ ] `rpm -V` dijalankan dan kode perubahannya ditafsirkan sebelum menyimpulkan.
- [ ] Kunci GPG diperiksa dan tidak pernah dimatikan verifikasinya.

Pelajaran terkait: [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat), [Guided Exercise: Investigasi Paket RPM](/system-administration/097-guided-exercise-investigasi-paket-rpm), dan [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf).
