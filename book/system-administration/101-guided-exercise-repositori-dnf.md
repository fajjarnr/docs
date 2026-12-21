# Guided Exercise: Repositori DNF

Latihan ini berjalan dua jalur. Jalur pertama membangun repo lokal dari direktori kosong dan membuktikan bagaimana `dnf config-manager` mengubah statusnya. Jalur kedua menambahkan repo dari URL, lalu memasang dan memperbarui paket uji untuk melihat bahwa versi berasal dari repo berbeda. Semua objek yang dibuat dibersihkan di akhir.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membuat file `.repo`, membaca statusnya lewat DNF, menambah repo dari URL, dan membuktikan perpindahan versi paket setelah repo pembaruan diaktifkan. Konsep dasarnya ada di [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).

Siapkan VM RHEL 9 dengan repo resmi aktif dan akses `sudo`:

```bash
dnf repolist --enabled
rpm -q dnf-plugins-core createrepo_c || true
```

Jika plugin atau pembuat metadata belum ada, pasang keduanya dengan `sudo dnf install dnf-plugins-core createrepo_c`.

## Langkah 1: Bangun repo lokal dari direktori kosong

```bash
sudo mkdir -p /var/tmp/repo-lab
sudo createrepo_c /var/tmp/repo-lab
sudo ls -l /var/tmp/repo-lab/repodata | head
```

Direktori tanpa paket pun menghasilkan `repodata`. Itu cukup untuk menguji konfigurasi dan status, bukan untuk mencari paket.

## Langkah 2: Daftarkan dan uji statusnya

Tulis file repo dengan `sudo tee` agar isi sampai ke `/etc/yum.repos.d/` dengan benar:

```bash
sudo tee /etc/yum.repos.d/local-lab.repo >/dev/null <<'EOF'
[local-lab]
name=Local Lab Repository
baseurl=file:///var/tmp/repo-lab
enabled=1
gpgcheck=0
EOF
sudo dnf makecache
dnf repolist --all | grep local-lab
```

Nilai `gpgcheck=0` dipakai hanya karena repo ini kosong dan terisolasi. Repo yang berisi paket produksi harus memakai `gpgcheck=1` dan kunci yang sudah diimpor.

Sekarang matikan dan aktifkan kembali repo tersebut:

```bash
sudo dnf config-manager --disable local-lab
dnf repolist --all | grep local-lab
dnf repolist --enabled | grep local-lab || echo "local-lab tidak aktif"
sudo dnf config-manager --enable local-lab
dnf repolist --enabled | grep local-lab
```

Perintah `--disable` mengubah baris menjadi `enabled=0`, tetapi file tidak dihapus. Saat repo aktif, keluaran yang diharapkan:

```text
$ dnf repolist --enabled | grep local-lab
local-lab            Local Lab Repository
```

Ketika `grep` tidak mencetak baris setelah `--disable`, itu pertanda repo dilewati, bukan perintah gagal. Ingat pula bahwa `--enablerepo` dan `--disablerepo` tanpa `config-manager` hanya berlaku untuk satu perintah DNF.

## Langkah 3: Tambah repo dari URL dan kenali file hasilnya

`--add-repo` menciptakan file `.repo` baru dengan nama yang diambil dari URL:

```bash
sudo dnf config-manager --add-repo="<url-file-atau-direktori-repo>"
ls /etc/yum.repos.d/
```

File yang dibuat berisi blok dengan nama hasil konversi URL, `name=created by dnf config-manager from <url>`, `baseurl`, dan `enabled=1`. Buka file itu, lalu tambahkan `gpgcheck=0` hanya jika repo memang paket uji yang tidak bertanda tangan. Untuk paket bertanda tangan, impor kunci publik lebih dulu dengan `sudo rpm --import <url-kunci>` dan arahkan `gpgkey` ke file lokal.

Buat satu lagi repo untuk pembaruan paket uji:

```bash
sudo tee /etc/yum.repos.d/errata-lab.repo >/dev/null <<'EOF'
[rht-lab-updates]
name=Lab Updates
baseurl=<url-repo-pembaruan>
enabled=1
gpgcheck=0
EOF
dnf repolist --all
```

Periksa dua status sekaligus: repo pemasangan dan repo pembaruan harus terbaca sebelum paket dicari.

## Langkah 4: Pasang paket, lalu perbarui dari repo lain

Nonaktifkan dulu repo pembaruan agar DNF mengambil versi awal:

```bash
sudo dnf config-manager --disable rht-lab-updates
dnf list rht-system
sudo dnf install rht-system
dnf list rht-system
```

Perintah `dnf list` terakhir menampilkan bagian `Installed Packages` dengan nomor versi, misalnya `1.0.0-1`. Catat nomor itu. Sekarang aktifkan repo pembaruan dan ulangi:

```bash
sudo dnf config-manager --enable rht-lab-updates
sudo dnf update rht-system
dnf list rht-system
```

Versi di `Installed Packages` berubah, misalnya menjadi `1.0.0-2`, dan nama repo di awalan `@` menunjukkan asal paket. Pola ini menjadi bukti bahwa pengaktifan repo benar-benar mengubah hasil transaksi, bukan sekadar daftar.

## Langkah 5: Periksa asal paket resmi

```bash
dnf info tree 2>/dev/null | grep -E 'Name|Repository' || true
```


## Kriteria verifikasi

- `/etc/yum.repos.d/local-lab.repo` ada dan memuat blok `[local-lab]` dengan `gpgcheck=0`.
- `dnf repolist --enabled` menampilkan `local-lab` di akhir latihan.
- `--disable` menghilangkan `local-lab` dari daftar repo aktif dan `--enable` mengembalikannya.
- `/var/tmp/repo-lab/repodata` berisi metadata hasil `createrepo_c`.
- Versi `rht-system` setelah `dnf update` berbeda dari versi saat pemasangan pertama.

## Pembersihan dan pemulihan

Definisi repo dan direktori uji dibersihkan agar transaksi berikutnya tidak memakai repo lab:

```bash
sudo rm -f /etc/yum.repos.d/local-lab.repo /etc/yum.repos.d/errata-lab.repo
sudo dnf remove rht-system
sudo rm -r /var/tmp/repo-lab
sudo dnf clean all
sudo dnf makecache
```

Hapus juga file `.repo` hasil `--add-repo` jika sudah tidak diperlukan. Jika Anda tidak ingin `createrepo_c` tertinggal, hapus dengan `sudo dnf remove createrepo_c`, tetapi biarkan `dnf-plugins-core` karena perintah DNF lain bergantung padanya. Bandingkan `dnf repolist --enabled` dengan kondisi awal sebelum menutup latihan.

Pelajaran terkait: [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Lab: Paket Software](/system-administration/102-lab-paket-software).
