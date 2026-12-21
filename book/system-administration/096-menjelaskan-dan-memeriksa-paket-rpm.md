# Menjelaskan dan Memeriksa Paket RPM

RPM adalah format paket sekaligus database yang mencatat setiap berkas yang dipasang di RHEL 9. Sebelum memasang atau menghapus perangkat lunak, administrator perlu membaca database itu untuk mengetahui paket apa yang terpasang, berkas apa yang dimilikinya, dan apakah berkas masih sesuai dengan aslinya. Pelajaran ini berfokus pada investigasi lokal dengan `rpm`, sedangkan pemasangan dan pembaruan tetap lewat DNF.

## Peran RPM dalam RHEL

RPM Package Manager, yang awalnya dikembangkan Red Hat, memberi cara standar membungkus perangkat lunak untuk didistribusikan. Mengelola perangkat lunak sebagai paket RPM lebih rapi daripada mengekstrak arsip ke sistem berkas: administrator bisa melacak berkas mana yang dipasang, berkas mana yang dihapus saat uninstall, dan memastikan paket pendukung sudah ada saat pemasangan. Seluruh perangkat lunak RHEL disediakan sebagai paket RPM, dan database lokal di `/var/lib/rpm` menyimpan catatan paket yang terpasang.

Nama berkas RPM terdiri dari empat unsur sebelum suffiks `.rpm`, yaitu `nama-versi-rilis.arsitektur`:

- **NAME** kata atau beberapa kata yang menggambarkan isinya, misalnya `coreutils`.
- **VERSION** nomor versi perangkat lunak aslinya, misalnya `8.32`.
- **RELEASE** nomor rilis paket untuk versi itu, ditetapkan pembungkus yang belum tentu pengembang aslinya, misalnya `31.el9`.
- **ARCH** arsitektur prosesor tempat paket dikompilasi, misalnya `x86_64` untuk x86 64 bit atau `aarch64` untuk ARM 64 bit.

Contoh nama berkas dan bagian-bagiannya:

```mermaid
flowchart LR
  F["coreutils-8.32-31.el9.x86_64.rpm"] --> N["Nama - coreutils"]
  F --> V["Versi - 8.32"]
  F --> R["Rilis - 31.el9"]
  F --> A["Arsitektur - x86_64"]
```

Paket biasanya diunduh dari repositori, yaitu lokasi terpusat untuk menyimpan dan memelihara paket RPM. Untuk memasang dari repositori cukup dengan nama paket: bila ada beberapa versi, RPM memilih nomor versi yang lebih baru; bila beberapa rilis dari satu versi ada, yang dipilih adalah rilis yang lebih baru.

Tiap paket RPM adalah arsip yang berisi berkas yang dipasang, metadata seperti nama, versi, rilis, arsitektur, ringkasan, deskripsi, kebutuhan akan paket lain, lisensi, dan catatan perubahan, serta skrip yang bisa berjalan saat paket dipasang, diperbarui, atau dihapus. Penyedia perangkat lunak lazimnya menandatangani paket secara digital dengan kunci GPG; Red Hat menandatangani semua paket yang dirilisnya. RPM gagal memasang paket bila tanda tangannya tidak cocok.

## Pembaruan dan beberapa versi paket

Red Hat merilis satu paket RPM lengkap untuk memperbarui perangkat lunak, jadi tidak perlu memasang versi lama lebih dulu sebelum menambalnya. Proses pembaruan melepaskan versi lama dan memasang yang terbaru. File konfigurasi biasanya dipertahankan, tetapi perilaku pastinya ditentukan pembungkus paket baru.

Umumnya hanya satu versi paket yang terpasang. Bila nama berkasnya tidak saling bentrok, beberapa versi boleh hidup berdampingan. Paket `kernel` adalah contohnya: kernel baru hanya diuji dengan cara boot ke kernel itu, sehingga paketnya sengaja mendukung banyak versi. Bila kernel baru gagal boot, sistem masih bisa kembali ke kernel sebelumnya.

## Query paket terpasang

`rpm` adalah alat tingkat rendah yang membaca informasi dari database lokal. Opsi `-p` dipakai untuk memeriksa berkas paket yang sudah diunduh tetapi belum dipasang, sehingga isinya bisa ditinjau lebih dulu.

```bash
rpm -qa
rpm -q openssh-server
rpm -qi openssh-server
rpm -ql openssh-server
rpm -qc openssh-server
rpm -qd openssh-server
rpm -qf /etc/ssh/sshd_config
```

`rpm -qa` mendaftar semua paket terpasang, `rpm -q` menampilkan versi yang sedang terpasang, `rpm -qi` memberi informasi rinci, `rpm -ql` mencantumkan berkas yang dipasang, `-qc` membatasi pada berkas konfigurasi, `-qd` pada dokumentasi, dan `-qf` menjawab paket mana yang memiliki sebuah berkas. Dua opsi lain yang berguna:

```bash
rpm -q --scripts openssh-server
rpm -q --changelog audit
```

`--scripts` menampilkan skrip shell yang berjalan sebelum atau sesudah pemasangan dan penghapusan, misalnya skrip yang membuat grup dan user `sshd`. `--changelog` menampilkan riwayat perubahan paket beserta catatan ticket yang terkait.

Contoh output (nilai dapat berbeda):

```text
$ rpm -q openssh-server
openssh-server-8.7p1-34.el9.x86_64
$ rpm -qc openssh-server
/etc/ssh/sshd_config
/etc/sysconfig/sshd
$ rpm -qf /etc/ssh/sshd_config
openssh-server-8.7p1-34.el9.x86_64
```

Bila sebuah berkas tidak dimiliki paket mana pun, `rpm -qf` melaporkan `file ... is not owned by any package`. Itu petunjuk bahwa berkas dibuat manual, berasal dari sumber lain, atau paketnya sudah dihapus.

## Memeriksa berkas paket yang belum terpasang

Tambahkan `-p` di sebelum opsi query untuk membaca berkas `.rpm` lokal. Perintah `rpm -qlp` mencantumkan berkas yang akan dipasang oleh paket itu.

```bash
ls -l podman-4.0.0-6.el9.x86_64.rpm
rpm -qlp podman-4.0.0-6.el9.x86_64.rpm
```

Memasang berkas RPM lokal memakai `rpm -ivh`. Beda dengan DNF, perintah ini tidak menyelesaikan dependensi dari beberapa repositori secara otomatis.

```bash
sudo rpm -ivh podman-4.0.0-6.el9.x86_64.rpm
```

> [!WARNING]
> Berhati-hatilah memasang paket dari pihak ketiga. Selain perangkat lunak yang dipasangnya, paket RPM bisa memuat skrip sembarangan yang berjalan sebagai `root` selama proses instalasi.

## Ekstraksi tanpa pemasangan

`rpm2cpio` mengubah paket RPM menjadi arsip cpio, yang kemudian bisa dibaca atau diekstrak dengan `cpio` tanpa memasang paketnya. Opsi `-i` mengekstrak dari standard input, `-d` membuat direktori induk sesuai kebutuhan mulai dari direktori kerja saat ini, `-v` menampilkan keluaran verbose, dan `-t` hanya mendaftarkan isi.

```bash
rpm2cpio httpd-2.4.51-7.el9_0.x86_64.rpm | cpio -tv
rpm2cpio httpd-2.4.51-7.el9_0.x86_64.rpm | cpio -idv
rpm2cpio httpd-2.4.51-7.el9_0.x86_64.rpm | cpio -id "*/etc/httpd/conf/httpd.conf"
```

Perintah terakhir mengambil satu berkas tertentu saja. Teknik ini berguna untuk membandingkan isi paket dengan berkas yang ada di sistem sebelum memutuskan pemasangan.

## Memverifikasi integritas berkas

`rpm -V` membandingkan ukuran, checksum, izin, kepemilikan, dan waktu modifikasi tiap berkas dengan catatan di database RPM. Keluaran kosong berarti semua berkas cocok. Baris berisi kode seperti `S.5....T.` menandai jenis perbedaan yang ditemukan.

```bash
sudo rpm -V openssh-server
echo "exit code: $?"
```

Verifikasi ini berguna setelah perubahan konfigurasi atau untuk mendeteksi biner yang berubah. Berkas di `/etc` memang wajar berubah saat dikonfigurasi, sedangkan perubahan pada biner di `/usr/bin` patut diselidiki. Perintah ini bukan antivirus; ia hanya menunjukkan ketidakcocokan terhadap database paket.

## Kunci GPG dan paket tepercaya

Kunci publik tersimpan di `/etc/pki/rpm-gpg/` dan diimpor ke database RPM sebagai `gpg-pubkey`. DNF memeriksa tanda tangan sebelum memasang bila `gpgcheck=1`.

```bash
rpm -qa 'gpg-pubkey*'
rpm -qi 'gpg-pubkey*' | head -10
```

Jangan menghapus kunci verifikasi atau mematikan `gpgcheck` untuk melewati galat. Bila tanda tangan gagal, periksa apakah kunci resmi sudah diimpor dan apakah repositorinya sah. Jangan mengedit database RPM secara manual; gunakan DNF untuk setiap perubahan paket.

## Referensi

Manual `rpm` (8), `rpm2cpio` (8), `cpio` (1), dan `rpmkeys` (8).

## Checklist

- [ ] Nama, versi, rilis, dan arsitektur paket dipahami, termasuk makna `el9` dan `x86_64`.
- [ ] `rpm -qa`, `rpm -q`, `rpm -qi`, `rpm -ql`, `rpm -qc`, `rpm -qd`, dan `rpm -qf` dipakai sesuai kebutuhan.
- [ ] `rpm -p` dipakai untuk memeriksa paket yang belum terpasang, dan `rpm2cpio` untuk mengekstraknya.
- [ ] `rpm -V` dijalankan dan kode perubahannya ditafsirkan sebelum menyimpulkan.
- [ ] Kunci GPG diperiksa dan verifikasi tanda tangan tidak pernah dimatikan.

Pelajaran terkait: [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat), [Guided Exercise: Investigasi Paket RPM](/system-administration/097-guided-exercise-investigasi-paket-rpm), dan [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf).
