# Registrasi, Subscription, dan Repositori

RHEL yang baru dipasang belum tentu bisa memasang paket. Sistem perlu terdaftar ke layanan langganan dan memiliki hak atas repositori resmi. Pelajaran ini membahas alur registrasi, pemeriksaan hak, dan verifikasi identitas host.

## Mendaftarkan sistem

Dengan akun Red Hat, daftarkan sistem yang Anda miliki:

```bash
sudo subscription-manager register --username <akun-redhat>
```

Anda akan diminta password atau metode autentikasi lain. Jika lingkungan memakai activation key, gunakan opsi `--org` dan `--activationkey` sesuai organisasi. Setelah terdaftar, periksa status dan identitas sistem:

```bash
sudo subscription-manager status
sudo subscription-manager identity
```

Status menunjukkan apakah langganan aktif dan sistem terdaftar. Untuk melihat repositori yang diaktifkan oleh langganan:

```bash
sudo subscription-manager repos --list-enabled
```

Contoh output (nilai dapat berbeda):

```text
subscription status:
	Overall Status: Current
```

```text
Repo ID:   rhel-9-for-x86_64-baseos-rpms
Repo Name: Red Hat Enterprise Linux 9 for x86_64 - BaseOS (RPMs)
Enabled:   1
```

Secara ringkas, alur kerja langganan terlihat seperti berikut:

```mermaid
flowchart TD
    A[Instal RHEL 9] --> B[Register sistem]
    B --> C[Attach langganan]
    C --> D[Repo BaseOS dan AppStream aktif]
    D --> E[dnf repolist]
    E --> F[Pasang paket]
```

> [!WARNING]
> Jangan menyimpan activation key, token, atau password di file catatan, skrip, maupun argumen perintah yang terlihat di riwayat shell. Untuk registrasi interaktif, gunakan `--username` agar password diminta tanpa direkam, dan ikuti prosedur resmi untuk activation key.

Jika `subscription-manager register` gagal karena koneksi atau kredensial, periksa kembali akun dan jaringan sebelum mencoba ulang. Setelah terdaftar, lanjutkan ke [Guided Exercise 02: Subscription dan Repositori](/system-administration/008-guided-exercise-02-subscription) dan [Lab 02: Registrasi dan Verifikasi Repositori](/system-administration/009-lab-02-registrasi-sistem).

## Melampirkan dan melepas langganan

Sistem yang terdaftar belum tentu langsung memiliki hak yang terpasang. Untuk memilih langganan yang sesuai secara otomatis:

```bash
sudo subscription-manager attach --auto
```

Jika Anda memiliki beberapa langganan dan perlu memilih yang spesifik, gunakan `--pool <id>`. Setelah itu periksa kembali dengan `status`.

Di lab, lepaskan sistem sebelum VM dihapus:

```bash
sudo subscription-manager unregister
```

Meninggalkan sistem terdaftar yang sudah tidak ada dapat menghabiskan kuota langganan. Jalankan perintah ini hanya pada sistem lab yang memang akan dihapus.

## Repositori dan dnf

RHEL memakai `dnf` sebagai antarmuka manajemen paket. Repositori aktif bisa dilihat langsung:

```bash
dnf repolist
```

Jika `dnf` mengeluh tidak menemukan repositori, periksa apakah langganan aktif, apakah repositori terdaftar, dan apakah nama host ke server repositori dapat diakses. Jangan langsung menambahkan repositori pihak ketiga untuk mengatasi masalah lisensi.

Di Rocky Linux atau AlmaLinux, `subscription-manager` tidak tersedia. Periksa repositori dengan `dnf repolist` dan baca definisi repositori di `/etc/yum.repos.d/`. Alur instalasi paketnya sama.

## Identitas host dan pemeriksaan hari pertama

Nama host yang benar penting untuk log, sertifikat, dan manajemen konfigurasi. Periksa dengan:

```bash
hostnamectl status
cat /etc/os-release
uname -r
```

Mengubah nama host secara permanen:

```bash
sudo hostnamectl set-hostname web01.lab.example.com
```

Hindari nama generik seperti `localhost` pada sistem yang akan dikelola. Setelah mengganti nama, sesuaikan juga catatan DNS atau `/etc/hosts` jika layanan bergantung padanya.

Jalankan pemeriksaan berikut setelah instalasi atau sebelum menyerahkan server ke pengguna:

```bash
sudo subscription-manager status || true
dnf repolist
ip -br address
systemctl --failed
df -h
```

Pastikan langganan atau repositori aktif, ada alamat IP, tidak ada unit yang gagal, dan ruang disk cukup. Jika `systemctl --failed` menunjukkan unit, baca lognya dengan `journalctl -u <unit>` sebelum menganggap sistem sehat.

## Checklist

- [ ] Sistem terdaftar dan memiliki hak langganan yang benar.
- [ ] `dnf repolist` menampilkan repositori yang dibutuhkan.
- [ ] Nama host permanen sudah sesuai dan tercatat di dokumentasi.
- [ ] Tidak ada unit gagal serta ruang disk mencukupi.
- [ ] Sistem lab dilepas dari langganan sebelum dihapus.

Pelajaran terkait: [Arsitektur dan Siklus Rilis RHEL](/system-administration/005-arsitektur-dan-siklus-rhel), [Guided Exercise 02: Subscription dan Repositori](/system-administration/008-guided-exercise-02-subscription), dan [Lab 02: Registrasi dan Verifikasi Repositori](/system-administration/009-lab-02-registrasi-sistem).
