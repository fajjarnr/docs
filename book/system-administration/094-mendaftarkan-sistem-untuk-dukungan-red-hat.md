# Mendaftarkan Sistem untuk Dukungan Red Hat

Sistem RHEL 9 yang baru terpasang perlu didaftarkan agar bisa mengambil paket dari repositori resmi Red Hat. Langganan adalah pintu masuk ke Content Delivery Network (CDN) yang mendistribusikan paket yang terus diperbarui, termasuk patch keamanan, perbaikan bug, dan penyempurnaan. Selain pembaruan perangkat lunak, pelanggan dengan langganan aktif mendapat sumber daya seperti Customer Portal Labs, solusi Knowledgebase, dokumentasi, Red Hat Insights, dan bantuan dukungan.

## Simple Content Access dan konsol baru

Sejak 2024 Red Hat memakai model langganan bernama Simple Content Access (SCA). Model berbasis akses ini memeriksa keberadaan langganan yang valid untuk organisasi, bukan lagi mengharuskan langganan ditempel satu per satu ke setiap sistem. Pengelolaan langganan dan peralatan pendukungnya jadi lebih sederhana. Bersamaan dengan peralihan itu, layanan yang sebelumnya ada di Red Hat Customer Portal (`https://access.redhat.com`) pindah ke Red Hat Hybrid Cloud Console (`https://console.redhat.com`), yang menyatukan pengelolaan sistem dan integrasi lebih dekat dengan Insights.

Akibatnya, `subscription-manager status` bisa menampilkan `Overall Status: Disabled` dan `System Purpose Status: Disabled` disertai keterangan bahwa host tetap memiliki akses konten. Itu wajar selama repo bisa dipakai. Untuk melihat pemakaian langganan, kunjungi halaman Subscription Inventory di Hybrid Cloud Console, karena `subscription-manager` tidak lagi melaporkan penggunaan entitlement per sistem.

## Alat yang tersedia

Ada beberapa cara mendaftarkan sistem: konsol web RHEL, `rhc`, atau `subscription-manager`.

- **Register** mengaitkan sistem dengan akun yang berlangganan aktif. Saat registrasi, sistem menerima sertifikat identitas unik untuk autentikasi ke layanan langganan.
- **Mengaktifkan repo tambahan** memberi akses ke paket sesuai kebutuhan. Repo bawaan otomatis aktif untuk produk yang terpasang, sehingga konten langsung bisa diambil.
- **Meninjau langganan** dilakukan lewat halaman Subscription Inventory di Hybrid Cloud Console.
- **Mendaftarkan ke Red Hat Insights** bersifat opsional, untuk analisis prediktif dan penanganan masalah secara proaktif.

## Mendaftarkan dengan rhc

Perintah `rhc` tersedia untuk RHEL 8.8 dan lebih baru. Secara bawaan, `rhc connect` mengaktifkan tiga fitur sekaligus: `content` untuk mengakses repo, `analytics` untuk Insights, dan `remote-management` untuk Remote Host Configuration daemon. Dibutuhkan akun Red Hat dengan langganan sah serta akses `root`.

```bash
sudo rhc connect
```

Perintah menanyakan username dan password, lalu melaporkan koneksi ke Red Hat Subscription Management dan Red Hat Insights serta aktivasi daemon remote host. Halaman pengelolaannya ada di `https://red.ht/connector`. Cara yang lebih aman dan cocok untuk otomatisasi memakai activation key, yaitu token autentikasi yang dibuat dan dikelola di Hybrid Cloud Console lewat Insights for RHEL, lalu Inventory, System Configuration, Activation Keys. Saat membuat activation key, Anda bisa mengaitkannya dengan versi RHEL terbaru atau menguncinya ke rilis lama tertentu, menentukan system purpose, dan menambah repo tambahan.

```bash
sudo rhc connect --activation-key=<nama-key> --organization=<organization-id>
```

Untuk melepaskan sistem, gunakan `rhc disconnect`, yang menonaktifkan daemon remote host serta memutus koneksi ke Insights dan Subscription Management.

## Mendaftarkan dengan subscription-manager

`rhc` adalah alat yang disarankan, tetapi tidak tersedia di RHEL 8.7 atau lebih lama. `subscription-manager` juga berguna bila hanya ingin membuka akses repo tanpa menghubungkan sistem ke Insights. Dengan SCA, registrasi cukup satu langkah:

```bash
sudo subscription-manager register
```

Perintah menanyakan username dan password. Alternatifnya, memakai activation key agar kredensial pribadi tidak dipakai berulang kali:

```bash
sudo subscription-manager register --activationkey <nama-key> --org <organization-id>
```

Periksa identitas dan statusnya:

```bash
sudo subscription-manager identity
sudo subscription-manager status
```

Contoh status pada sistem SCA:

```text
Overall Status: Disabled
Content Access Mode is set to Simple Content Access. This host has access to content, regardless of subscription status.

System Purpose Status: Disabled
```

> [!WARNING]
> Jangan menulis password, token, atau activation key ke dalam skrip, berkas catatan, atau argumen yang terekam di riwayat shell. Simpan activation key hanya di sistem manajemen rahasia yang disetujui organisasi.

`subscription-manager` tidak dapat menghubungkan sistem ke Insights. Bila ingin memakai analisis prediktif setelah registrasi, jalankan `insights-client --register`. Perintah itu mengaktifkan penjadwalan pengumpulan data, menulis fakta ke `/etc/rhsm/facts/insights-client.facts`, mengunggah laporan, lalu menunjuk ke konsol Insights di `https://console.redhat.com/insights/`. Untuk melepaskan sistem, jalankan `subscription-manager unregister`.

## System purpose

System purpose adalah penanda opsional yang memudahkan penyaringan inventori. Atributnya bisa diatur lewat subperintah `subscription-manager syspurpose`:

- **Role**: Red Hat Enterprise Linux Server, Workstation, atau Compute Node.
- **Service-Level Agreement**: Premium, Standard, atau Self-Support.
- **Usage**: Production, Development/Test, atau Disaster Recovery.

```bash
sudo subscription-manager syspurpose role --set 'Red Hat Enterprise Linux Workstation'
sudo subscription-manager syspurpose service-level --set 'Premium'
sudo subscription-manager syspurpose usage --set 'Development/Test'
sudo subscription-manager syspurpose usage --list
```

Opsi `--list` menampilkan nilai yang tersedia untuk atribut yang bersangkutan.

## Konsol web dan saat instalasi

Bila lebih nyaman dengan antarmuka grafis, login ke konsol web RHEL sebagai pengguna privileged, buka Subscriptions untuk melihat status dan produk yang terpasang, lalu klik Register pada bagian Overview. Kotak dialog menerima username dan password, atau activation key beserta organization identifier. Pendaftaran ke Red Hat Insights sudah dicentang secara bawaan.

Saat memasang RHEL 9 di mesin fisik maupun virtual, installer Anaconda bisa mendaftarkan sistem sebelum paket dipasang. Klik Connect to Red Hat pada ringkasan instalasi, lalu otentikasi dengan username dan password atau activation key; system purpose dan Insights bersifat opsional. Untuk instalasi otomatis lewat Kickstart, perintah `rhsm` memerlukan activation key dan organization identifier.

## Sertifikat identitas

Sistem yang terdaftar menyimpan beberapa sertifikat di bawah `/etc/pki`: sertifikat produk di `/etc/pki/product-default`, pasangan sertifikat dan kunci konsumen di `/etc/pki/consumer`, serta pasangan sertifikat dan kunci entitlement di `/etc/pki/entitlement`. Isinya bisa dibaca dengan `rct cat-cert`:

```bash
sudo rct cat-cert /etc/pki/product-default/479.pem
```

Contoh keluaran (nilai dapat berbeda):

```text
+-------------------------------------------+
	Product Certificate
+-------------------------------------------+

Certificate:
	Path: /etc/pki/product-default/479.pem
	Version: 1.0
	Serial: 12750047592154747826
	Start Date: 2023-01-18 17:26:16+00:00
	End Date: 2043-01-18 17:26:16+00:00

Product:
	ID: 479
	Name: Red Hat Enterprise Linux for x86_64
	Version: 9.3
	Arch: x86_64
	Tags: rhel-9,rhel-9-x86_64
```

## Akses repositori dan pelepasan

Daftar repo yang diaktifkan bisa dilihat dengan:

```bash
dnf repolist
sudo subscription-manager repos --list-enabled
```

Nama seperti `rhel-9-for-x86_64-baseos-rpms` dan `rhel-9-for-x86_64-appstream-rpms` menunjukkan arsitektur dan rilis yang sesuai sistem. Bila repo yang dibutuhkan belum aktif, aktifkan dengan `sudo subscription-manager repos --enable <repo-id>`.

Di lab, lepaskan sistem sebelum VM dihapus agar tidak menyisakan entri host yang sudah tidak ada, memakai `sudo subscription-manager unregister` atau `sudo rhc disconnect`. Jalankan hanya pada VM lab yang memang akan dihapus, bukan pada server bersama. Di Rocky Linux atau AlmaLinux, `subscription-manager` tidak dipakai; pemeriksaan cukup dengan `dnf repolist` dan isi `/etc/yum.repos.d/`.

## Referensi

Manual `rhc` (8), `subscription-manager` (8), dan `rct` (8), serta panduan *Getting Started with RHEL System Registration*, *Getting Started with Activation Keys on the Hybrid Cloud Console*, dan *Viewing and Managing your Subscription Inventory on the Hybrid Cloud Console*.

## Checklist

- [ ] Sistem sudah terdaftar dengan akun atau activation key yang benar.
- [ ] Password, token, dan activation key tidak tersimpan di berkas atau riwayat shell.
- [ ] `subscription-manager status` dipahami sesuai mode SCA atau entitlement.
- [ ] Peran `rhc`, `insights-client`, dan `subscription-manager` serta system purpose dipahami.
- [ ] `dnf repolist` menampilkan repositori BaseOS dan AppStream.
- [ ] Sistem lab dilepas dengan `unregister` atau `rhc disconnect` sebelum VM dihapus.

Pelajaran terkait: [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
