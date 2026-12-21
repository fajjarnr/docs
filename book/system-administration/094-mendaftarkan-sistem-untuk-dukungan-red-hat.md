# Mendaftarkan Sistem untuk Dukungan Red Hat

Sistem RHEL 9 yang baru terpasang memerlukan registrasi agar dapat mengakses repositori resmi Red Hat dan membuka kasus dukungan. Pelajaran ini membahas alur registrasi dengan `subscription-manager`, pengaruh Simple Content Access (SCA), verifikasi akses repositori, dan pelepasan sistem lab.

## Mengapa sistem perlu didaftarkan

Registrasi menghubungkan identitas host ke akun Red Hat Customer Portal. Setelah terdaftar, sistem memperoleh akses ke repositori BaseOS dan AppStream sehingga `dnf` dapat memasang serta memperbarui paket. Registrasi juga menjadi syarat umum untuk membuka dukungan teknis dan menghubungkan sistem ke Red Hat Insights.

Tanpa registrasi, `dnf install` akan gagal menemukan paket dari repositori resmi karena tidak ada metadata repo yang bisa diakses. Sistem yang tidak terdaftar tetap bisa menjalankan perintah lokal, tetapi pembaruan keamanan dan dukungan resmi tidak tersedia.

## Mendaftarkan sistem

Gunakan akun Red Hat Anda. Opsi `--username` membuat password diminta secara interaktif sehingga tidak tersimpan di riwayat shell:

```bash
sudo subscription-manager register --username <akun-redhat>
```

Untuk lingkungan otomatis, gunakan organization ID dan activation key:

```bash
sudo subscription-manager register --org=<organization-id> --activationkey=<nama-key>
```

> [!WARNING]
> Jangan menulis password, token, atau activation key ke dalam skrip, file catatan, atau argumen yang terekam riwayat shell. Simpan activation key hanya di sistem manajemen rahasia yang disetujui organisasi.

## Memeriksa status dan SCA

Setelah registrasi, periksa identitas dan status langganan:

```bash
sudo subscription-manager identity
sudo subscription-manager status
```

RHEL 9 secara default memakai Simple Content Access (SCA). Pada mode ini tidak ada langganan yang perlu dipasang ke host, sehingga status dapat menampilkan `Overall Status: Disabled` dengan keterangan bahwa host tetap memiliki akses konten:

```text
Overall Status: Disabled
Content Access Mode is set to Simple Content Access. This host has access to content, regardless of subscription status.
```

Kondisi tersebut normal selama repositori dapat digunakan. Verifikasi dengan:

```bash
dnf repolist
```

Jika akun lab masih memakai mode entitlement lama, status perlu `Current` dan langganan dipasang dengan `sudo subscription-manager attach --auto`. Jangan menjalankan langkah itu pada akun SCA karena tidak diperlukan.

## Akses repositori dan pelepasan

Daftar repo yang diaktifkan bisa dilihat lewat `subscription-manager`:

```bash
sudo subscription-manager repos --list-enabled
```

Nama repo seperti `rhel-9-for-x86_64-baseos-rpms` dan `rhel-9-for-x86_64-appstream-rpms` menunjukkan arsitektur dan rilis yang sesuai sistem. Jika repo yang dibutuhkan belum aktif, aktifkan dengan `sudo subscription-manager repos --enable <repo-id>`.

Di lab, lepaskan sistem sebelum VM dihapus agar tidak meninggalkan entri host yang sudah tidak ada:

```bash
sudo subscription-manager unregister
```

Jalankan perintah itu hanya pada VM lab yang memang akan dihapus, bukan pada server bersama. Di Rocky Linux atau AlmaLinux, `subscription-manager` tidak digunakan, sehingga pemeriksaan cukup dilakukan dengan `dnf repolist` dan isi `/etc/yum.repos.d/`.

## Checklist

- [ ] Sistem sudah terdaftar dengan akun atau activation key yang benar.
- [ ] Password, token, dan activation key tidak tersimpan di file atau riwayat shell.
- [ ] `subscription-manager status` dipahami sesuai mode SCA atau entitlement.
- [ ] `dnf repolist` menampilkan repositori BaseOS dan AppStream.
- [ ] Sistem lab dilepas dengan `unregister` sebelum VM dihapus.

Pelajaran terkait: [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
