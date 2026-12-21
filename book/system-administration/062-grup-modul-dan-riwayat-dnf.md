# Grup, Modul, dan Riwayat DNF

Di luar memasang satu paket, DNF bisa memasang kumpulan paket sekaligus, memilih versi komponen lewat module stream, dan melacak setiap perubahan. Pelajaran ini melengkapi operasi dasar dengan grup, modul, riwayat transaksi, dan cara memeriksa asal paket.

## Paket grup dan kebutuhan satu peran

Package group adalah kumpulan paket yang sering dipakai bersama, misalnya alat pengembangan atau server web. Daftar grup di RHEL 9 memakai nama berbahasa Inggris.

```bash
dnf group list
dnf group list --hidden
dnf groupinfo "Development Tools"
sudo dnf group install "Development Tools"
```

`dnf group list --hidden` menampilkan grup yang tidak tampil default. `groupinfo` memperlihatkan paket wajib dan opsional sebelum Anda memasangnya. Grup cocok untuk membangun server baru, tetapi pada server produksi yang sudah berjalan, memasang grup bisa menarik puluhan paket yang tidak dibutuhkan. Periksa daftar transaksi DNF sebelum menyetujui.

Contoh output (nilai dapat berbeda):

```text
$ dnf group info "Development Tools"
Group: Development Tools
 Mandatory Packages:
   autoconf
   automake
   gcc
 Optional Packages:
   git
   make
```

## Module stream

AppStream menyediakan beberapa versi dari komponen yang sama dalam bentuk module stream, misalnya Node.js atau PHP. Stream yang aktif menentukan versi yang dipasang.

```bash
dnf module list nodejs
dnf module enable nodejs:20
sudo dnf module install nodejs
dnf module list --installed
```

Ganti nomor stream sesuai yang tersedia di repositori Anda. Mengganti stream pada sistem yang sudah berjalan tidak selalu mulus; DNF mungkin menolak atau meminta reset. Hindari `dnf module reset` pada server produksi tanpa membaca dampaknya ke paket terpasang. Catat stream aktif di dokumentasi server agar perubahan berikutnya tidak menebak-nebak.

> [!WARNING]
> Mengganti module stream pada server yang sudah berjalan dapat menurunkan atau mengganti versi paket terpasang. Uji di VM staging dan siapkan rollback sebelum mengubah stream produksi.

## Riwayat, undo, dan rollback

Setiap transaksi masuk ke riwayat. Nomor transaksi berbeda di tiap server, jadi baca daftar dulu.

```bash
dnf history
dnf history info 12
dnf history undo 12
dnf history rollback 12
```

`undo` membalik satu transaksi. `rollback` mengembalikan sistem ke kondisi sebelum nomor transaksi yang disebut, sehingga semua transaksi sesudahnya ikut dibatalkan. Keduanya bergantung pada paket lama yang masih tersedia di repositori. Jika paket sudah ditarik atau dependensi berubah, rollback gagal di tengah jalan. Anggap riwayat sebagai alat bantu, bukan pengganti snapshot VM. Sebelum perubahan besar, ambil snapshot atau setidaknya simpan daftar paket dengan `rpm -qa | sort`.

## Memeriksa asal paket

Saat ada paket mencurigakan atau versi tidak sesuai, periksa repositorinya.

```bash
dnf info nginx
dnf repoquery --installed --qf '%{name}-%{version}-%{release}.%{arch}\n'
dnf repoquery --info nginx
dnf repolist -v
```

`dnf info` menampilkan baris `Repository` untuk paket yang tersedia. Untuk paket terpasang, `dnf history info` menunjukkan transaksi yang memasangnya. `dnf repolist -v` menunjukkan `baseurl` atau `metalink` tiap repo aktif. Jika sebuah paket berasal dari repo pihak ketiga, pastikan Anda mengenal pemilik repo, kunci GPG-nya, dan alasan repo itu ada. Repositori yatim yang tidak lagi dipakai sebaiknya dinonaktifkan atau file `.repo`-nya dihapus, lalu jalankan `dnf clean all` dan `dnf makecache` agar metadata segar.

Dasar operasi DNF ada di [Manajemen Paket dengan DNF](/system-administration/060-manajemen-paket-dnf), dan query paket di [RPM dan Repositori](/system-administration/061-rpm-dan-repositori).

## Checklist

- [ ] Baca `groupinfo` sebelum memasang grup.
- [ ] Catat module stream yang aktif dan jangan menggantinya tanpa rencana.
- [ ] Pahami selisih `undo` dan `rollback` sebelum memakainya.
- [ ] Ketahui asal setiap paket dan bersihkan repositori yang tidak terpakai.

Pelajaran terkait: [Manajemen Paket dengan DNF](/system-administration/060-manajemen-paket-dnf) dan [RPM dan Repositori](/system-administration/061-rpm-dan-repositori).
