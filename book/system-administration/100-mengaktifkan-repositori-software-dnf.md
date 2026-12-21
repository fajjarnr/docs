# Mengaktifkan Repositori Software DNF

DNF tidak bisa menebak dari mana sebuah paket harus diambil. Sebelum transaksi apa pun, ia membaca daftar repositori yang dikenal sistem, mengunduh metadata tiap repo, lalu hanya memilih paket dari repo yang sedang aktif. Pelajaran ini membahas asal definisi repo, arti tiap kolomnya, cara mengubah statusnya, dan cara menjaga kepercayaan lewat kunci GPG.

## Daftar repo dan metadata

Repositori adalah kumpulan paket RPM plus direktori `repodata` yang berisi indeks, dependensi, dan checksum. DNF menyalin indeks itu ke cache lokal, merencanakan transaksi dari indeks tersebut, baru kemudian mengunduh paket yang diperlukan. Karena itu repo yang tidak bisa diakses membuat perintah gagal lebih awal, sebelum ada paket yang disentuh.

```bash
dnf repolist --all
dnf repolist --enabled
ls /etc/yum.repos.d/
```

Keluaran `dnf repolist --all` memuat tiga kolom: `repo id`, `repo name`, dan `status`. Dua baris yang biasanya muncul di RHEL 9 adalah `rhel-9-for-x86_64-baseos-rpms` dan `rhel-9-for-x86_64-appstream-rpms`, keduanya berstatus `enabled`.

Status itu tidak serta merta berarti setiap paket sudah diizinkan. Langganan Red Hat memberi hak atas kumpulan repo tertentu. Dengan Simple Content Access (SCA), sistem tidak perlu mengaitkan langganan satu per satu: selama sistem terdaftar, ia boleh memakai repo dari langganan yang dibeli organisasi. SCA diaktifkan di Customer Portal melalui menu My Substitutions, tepatnya Subscription Allocations, atau lewat server Satellite organisasi.

Jika repo resmi tidak muncul, periksa pendaftaran sistem dan konektivitas sebelum menyalahkan paketnya. Untuk sistem yang memakai SCA, `Overall Status: Disabled` pada `subscription-manager status` bukan kerusakan selama repo tetap bisa dibaca.

## Tempat definisi repo dan isi file .repo

Ada dua tempat yang dibaca DNF: file berekstensi `.repo` di `/etc/yum.repos.d/` dan blok `[repository]` di `/etc/dnf/dnf.conf`. Red Hat menyarankan file `.repo` untuk definisi repo, sementara `dnf.conf` dipakai untuk pengaturan tambahan. Keduanya tetap dicari secara default, tetapi file `.repo` menang apabila ada pengaturan yang sama.

Satu file `.repo` boleh memuat beberapa blok. Tiap blok diawali nama satu kata di dalam kurung siku, diikuti kunci seperti `name`, `baseurl` atau `metalink`, `enabled`, `gpgcheck`, dan `gpgkey`. Variabel `$releasever` dan `$basearch` membuat satu file bisa dipakai ulang di beberapa versi dan arsitektur:

```ini
[repo-internal]
name=Paket Internal Perusahaan $releasever - $basearch
baseurl=https://<host-repositori>/rhel/$releasever/$basearch/os/
enabled=1
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-internal

[repo-internal-source]
name=Sumber Paket Internal
baseurl=https://<host-repositori>/rhel/$releasever/source/
enabled=0
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-internal
```

Baris dengan `enabled=0` tetap mendefinisikan repo, tetapi DNF tidak mencarinya dalam transaksi biasa. Blok seperti ini berguna untuk paket sumber yang hanya dipanggil sesekali. Baris `baseurl` yang diawali tanda pagar tidak dibaca, sehingga pola itu sering dipakai untuk menyimpan alternatif URL sementara sebuah `metalink` aktif.

Repo resmi RHEL 9 terbagi atas BaseOS untuk komponen inti sistem dan AppStream untuk aplikasi, runtime, serta aliran versi. Keduanya sebaiknya tetap aktif di server produksi.

## Mengubah status repo

`dnf config-manager` menyimpan perubahan status secara permanen dengan mengubah nilai `enabled` pada file repo. Opsi `--enablerepo=POLA` dan `--disablerepo=POLA` melakukan hal yang sama hanya untuk satu kali menjalankan perintah, tanpa menyentuh file.

```bash
sudo dnf config-manager --enable rhel-9-for-x86_64-appstream-rpms
sudo dnf config-manager --disable rht-updates
sudo dnf config-manager --dump | head -20
```

Untuk repo yang dikelola oleh langganan, perubahan permanen lebih baik lewat `subscription-manager repos`:

```bash
sudo subscription-manager repos --list-enabled
sudo subscription-manager repos --enable rhel-9-for-x86_64-appstream-rpms
```

Sumber pihak ketiga bisa berupa situs web, server FTP, atau direktori lokal. Perintah `--add-repo` membuatkan file `.repo` dari sebuah URL dan mengisi `name`, `baseurl`, serta `enabled=1` otomatis:

```bash
sudo dnf config-manager --add-repo="https://dl.fedoraproject.org/pub/epel/9/Everything/x86_64/"
ls /etc/yum.repos.d/
```

File yang dibuat mendapat nama dari URL sumber, misalnya `dl.fedoraproject.org_pub_epel_9_Everything_x86_64_.repo`. Perintah ini hanya menambah definisi. Anda tetap perlu memeriksa isinya dan mengatur kepercayaan paket sebelum memakainya.

> [!WARNING]
> Jangan menonaktifkan BaseOS atau AppStream di server produksi karena pembaruan keamanan dan dependensi akan gagal. Repo pihak ketiga baru boleh dipakai setelah mendapat persetujuan keamanan organisasi.

## Kunci GPG dan paket konfigurasi

Paket RPM ditandatangani dengan kunci privat, lalu diverifikasi dengan kunci publik yang diimpor. `rpm --import` mengimpor kunci itu ke database lokal, sedangkan DNF membaca lokasi kunci dari `gpgkey` di file repo dan mengimpornya saat diperlukan. Kunci sering tersedia di situs repo, misalnya `http://dl.fedoraproject.org/pub/epel/RPM-GPG-KEY-EPEL-9`, tetapi administrator sebaiknya mengunduhnya ke file lokal dan menunjuknya dengan `file://` agar DNF tidak mengambil kunci dari sumber eksternal setiap kali:

```ini
[EPEL]
name=EPEL 9
baseurl=https://dl.fedoraproject.org/pub/epel/9/Everything/x86_64/
enabled=1
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-EPEL-9
```

Beberapa penyedia repo membungkus file konfigurasi dan kunci publik ke dalam satu paket RPM. Setelah mengunduh paket itu, impor kuncinya lebih dulu, lalu pasang paket konfigurasinya:

```bash
sudo rpm --import https://dl.fedoraproject.org/pub/epel/RPM-GPG-KEY-EPEL-9
sudo dnf install https://dl.fedoraproject.org/pub/epel/epel-release-latest-9.noarch.rpm
```

> [!WARNING]
> Impor kunci GPG sebelum memasang paket bertanda tangan. Tanpa kunci itu DNF menolak paket. Opsi `--nogpgcheck` memang melewati pemeriksaan, tetapi bisa memasang paket palsu atau yang sudah dimanipulasi.

## Repo lokal dan penyegaran metadata

Untuk paket internal atau lab tanpa internet, kumpulkan RPM ke satu direktori, bangun indeks dengan `createrepo_c`, lalu tentukan repo dengan `baseurl=file://...`:

```bash
sudo dnf install createrepo_c
sudo mkdir -p /var/local-repo
sudo cp ~/paket/*.rpm /var/local-repo/
sudo createrepo_c /var/local-repo
```

```ini
[local-lab]
name=Local Lab Repository
baseurl=file:///var/local-repo
enabled=1
gpgcheck=0
```

Nilai `gpgcheck=0` hanya pantas untuk lab yang terisolasi. Di lingkungan produksi, tanda tangani paket dengan kunci organisasi, sebar kunci publiknya, dan biarkan `gpgcheck=1`. Setiap kali isi direktori berubah, jalankan ulang `createrepo_c`, lalu segarkan cache DNF:

```bash
sudo dnf clean all
sudo dnf makecache
dnf repolist --enabled
dnf info <paket>
dnf repoquery --origin <paket>
```

`dnf info` dan `dnf repoquery` membantu melacak dari repo mana sebuah paket berasal. Jika asalnya tidak dikenal, telusuri pemilik dan alasannya sebelum memasangnya.

> [!TIP]
> Simpan hanya repo yang masih dipakai. Nonaktifkan atau hapus file `.repo` yang usang, lalu jalankan `dnf clean all` dan `dnf makecache` agar metadata lama tidak menyesatkan transaksi berikutnya.

Rujukan lanjutan: halaman manual `dnf(8)`, `dnf.conf(5)`, dan `dnf-config-manager(8)`, serta panduan Managing Software with the DNF Tool di `https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/managing_software_with_the_dnf_tool`.

## Checklist

- [ ] `dnf repolist --all` dan `--enabled` menampilkan repo yang benar beserta statusnya.
- [ ] Perubahan repo langganan dilakukan lewat `subscription-manager`, sedangkan repo biasa lewat `dnf config-manager`.
- [ ] Opsi `--enablerepo` dipahami sebagai pengaktifan sementara untuk satu perintah.
- [ ] File `.repo` memuat `enabled`, `gpgcheck`, dan lokasi `gpgkey` yang valid.
- [ ] Kunci GPG diimpor sebelum paket bertanda tangan dipasang.
- [ ] Repo lokal dibangun ulang dengan `createrepo_c` setelah isinya berubah.

Pelajaran terkait: [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Guided Exercise: Repositori DNF](/system-administration/101-guided-exercise-repositori-dnf).
