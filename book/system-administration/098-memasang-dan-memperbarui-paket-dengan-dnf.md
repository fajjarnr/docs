# Memasang dan Memperbarui Paket dengan DNF

DNF (Dandified YUM) adalah manajer paket RHEL 9 yang menggantikan YUM. Perintahnya secara fungsional sama, dan nama lama masih ada sebagai tautan simbolik ke DNF, misalnya `yum` yang mengarah ke `dnf-3` serta `yum-config-manager` dan `yumdownloader` yang mengarah ke utilitas di `/usr/libexec/dnf-utils`. Dokumentasi lama yang menyebut `yum` jadi masih bisa diikuti. Perintah `rpm` tetap berguna untuk query, tetapi tidak dirancang bekerja dengan repositori maupun menyelesaikan dependensi dari banyak sumber.

DNF mengambil metadata dari repositori, menyelesaikan dependensi, lalu memanggil RPM untuk memasang berkas. Pelajaran ini membahas operasi sehari-hari: mencari dan memasang paket, menghapus dengan aman, memperbarui sistem, membaca riwayat transaksi, grup paket, dan module stream.

## Mencari paket

Gunakan `dnf help` untuk bantuan dan `dnf list` untuk melihat paket yang terpasang maupun tersedia:

```bash
dnf help
dnf list 'http*'
dnf search nginx
dnf search all 'web server'
dnf info nginx
dnf provides */semanage
```

`dnf search KEYWORD` hanya mencocokkan kata kunci di kolom nama dan ringkasan. Bila ingin mencari di deskripsi juga, pakai `dnf search all`. `dnf info` memberi rincian termasuk ukuran unduhan dan ruang yang dibutuhkan setelah pemasangan. `dnf provides` menerima jalur berkas, sering dengan wildcard, untuk mencari paket yang menyediakannya, misalnya `dnf provides /var/www/html`.

Contoh potongan info:

```text
Name         : httpd
Version      : 2.4.51
Release      : 5.el9
Architecture : x86_64
Size         : 1.5 M
Source       : httpd-2.4.51-5.el9.src.rpm
Repository   : rhel-9.0-for-x86_64-appstream-rpms
Summary      : Apache HTTP Server
License      : ASL 2.0
```

## Memasang dan menghapus paket

```bash
sudo dnf install nginx
sudo dnf remove nginx
```

DNF menampilkan paket yang akan dipasang beserta dependensinya, termasuk weak dependencies, lalu ringkasan jumlah paket, total ukuran unduhan, dan ukuran terpasang. Baca daftar itu sebelum menjawab `y`. Bila paket sudah ada, DNF melaporkan `Nothing to do`.

`dnf remove` menghapus paket yang diminta **dan paket apa pun yang memerlukannya**, berlanjut ke paket yang memerlukan paket tersebut, dan seterusnya. Karena itu periksa daftar penghapusan dengan saksama. Sebelum menghapus, pastikan tidak ada layanan atau pengguna yang bergantung pada paket itu.

## Memperbarui sistem dengan aman

`dnf update PACKAGENAME` mengambil versi yang lebih baru beserta dependensinya. Tanpa nama paket, perintah menerapkan semua pembaruan yang relevan. File konfigurasi umumnya dipertahankan, tetapi bisa diganti nama bila pembungkus paket menilai nama lama tidak lagi cocok.

```bash
dnf check-update || true
sudo dnf update --assumeno
sudo dnf update
```

`dnf check-update` keluar dengan kode 100 bila ada pembaruan dan 0 bila tidak ada. Opsi `--assumeno` menampilkan ringkasan tanpa menerapkan perubahan, sehingga bisa dipakai untuk simulasi.

Kernel bisa dipasang dalam beberapa versi sekaligus karena kernel baru hanya bisa diuji dengan boot ke kernel itu. Bila kernel baru gagal, versi lama masih tersedia.

Berkas konfigurasi dapat memuat daftar paket yang selalu dipasang meskipun administrator hanya meminta pembaruan, sehingga paket seperti kernel versi lama tetap tersedia saat transaksi `update` dijalankan.

```bash
dnf list kernel
uname -r
uname -a
sudo dnf needs-restarting -r
sudo dnf needs-restarting -s
```

`uname -r` hanya menampilkan versi dan rilis kernel, sedangkan `uname -a` menambah informasi mesin. `needs-restarting` berasal dari paket `dnf-plugins-core`: opsi `-r` memeriksa apakah reboot diperlukan dan `-s` layanan mana yang perlu dimulai ulang. Rencanakan jendela reboot untuk pembaruan kernel, glibc, atau systemd. Jangan menjalankan `dnf update` di server produksi tanpa persetujuan, snapshot, dan rencana pemulihan.

> [!WARNING]
> `dnf update` dan `dnf remove` mengubah paket sistem. Simpan daftar paket dengan `rpm -qa | sort > ~/paket-sebelum.txt` dan ambil snapshot VM sebelum perubahan besar.

## Grup paket

DNF mengenal grup, yaitu kumpulan perangkat lunak terkait yang dipasang bersama. Ada grup biasa berisi paket dan environment group berisi grup-grup lain. Paket atau grup di dalamnya diberi label `mandatory` harus dipasang, `default` biasanya dipasang, atau `optional` tidak dipasang kecuali diminta.

```bash
dnf group list
dnf group list hidden
dnf group info "Development Tools"
sudo dnf group install "Development Tools"
```

Beberapa grup tersembunyi karena normalnya dipasang lewat environment group; tampilkan dengan `dnf group list hidden`. `dnf group info` mencantumkan daftar paket mandatory, default, dan optional. `dnf group install` memasang paket mandatory dan default beserta dependensinya.

Mulai RHEL 7, grup diperlakukan sebagai objek yang dilacak sistem. Bila repo menambah paket mandatory atau default baru ke grup yang sudah terpasang, paket itu ikut terpasang saat pembaruan. Grup dianggap terpasang hanya bila benar-benar dipasangkan lewat perintah group install; `dnf group mark install NAMAGROUP` bisa menandai grup agar paket yang kurang diambil saat pembaruan berikutnya.

Sebagai perbandingan, RHEL 6 dan sebelumnya menganggap grup terpasang bila semua paket mandatory-nya sudah terpasang, atau bila grup itu tidak memiliki paket mandatory tetapi memiliki paket default atau optional yang terpasang. Perbedaan lainnya ada pada nama perintah: RHEL 6 mengenal `yum grouplist`, sedangkan RHEL 7 dan RHEL 8 memakai `yum group list` dalam bentuk dua kata.

## Riwayat transaksi

Semua transaksi pemasangan dan penghapusan dicatat di `/var/log/dnf.rpm.log`, sedangkan ringkasannya bisa dilihat lewat `dnf history`.

```bash
tail -5 /var/log/dnf.rpm.log
dnf history
dnf history info last
sudo dnf history undo <nomor-transaksi>
```

Nomor transaksi berbeda di setiap server. `history info` menampilkan rincian seperti waktu mulai dan selesai, hash rpmdb, user, kode kembalian, releasever, baris perintah, dan daftar paket yang diubah. `history undo` membalik satu transaksi, sedangkan `history rollback` membatalkan semua transaksi sesudah nomor yang dipilih. Keduanya bisa gagal bila paket lama sudah tidak tersedia di repositori. Perlakukan riwayat sebagai alat bantu, bukan pengganti snapshot.

Ringkasan perintah yang sering dipakai:

| Kebutuhan | Perintah |
| --- | --- |
| Daftar paket terpasang dan tersedia | `dnf list [NAME-PATTERN]` |
| Daftar grup | `dnf group list` |
| Cari paket lewat kata kunci | `dnf search KEYWORD` |
| Rincian paket | `dnf info PACKAGENAME` |
| Pasang paket | `dnf install PACKAGENAME` |
| Pasang grup | `dnf group install GROUPNAME` |
| Perbarui semua paket | `dnf update` |
| Hapus paket | `dnf remove PACKAGENAME` |
| Tampilkan riwayat transaksi | `dnf history` |

## Module stream

Modularity memungkinkan satu repositori menyimpan beberapa versi aplikasi beserta dependensinya, sehingga tidak perlu memelihara repo terpisah untuk tiap versi. RHEL 9 membagi konten menjadi dua repositori utama. **BaseOS** menyediakan konten sistem operasi inti sebagai paket RPM dengan siklus hidup yang sama seperti rilis RHEL sebelumnya. **Application Stream** (AppStream) menyediakan modul dan paket RPM tradisional dengan siklus hidup yang sama dengan RHEL 9 atau lebih pendek. Keduanya merupakan bagian yang diperlukan dari sistem RHEL 9.

Modul adalah sekumpulan paket RPM yang saling terkait dan biasanya diorganisasikan di sekitar satu versi aplikasi atau bahasa pemrograman: paket aplikasi, pustaka dependensi khusus, dokumentasi, dan utilitas bantu. Tiap modul bisa memiliki beberapa **stream** yang menyimpan versi berbeda; tiap stream menerima pembaruan secara mandiri dan bisa dianggap seperti repositori virtual di dalam AppStream. Untuk satu modul hanya satu stream yang bisa diaktifkan.

Tiap modul juga bisa memiliki **profile**, yaitu daftar paket yang dipasang bersama untuk satu kebutuhan, misalnya server, klien, pengembangan, atau instalasi minimal. Bila profile tidak disebut, yang dipakai adalah profile bawaan.

```bash
dnf module list nodejs
dnf module info nodejs
dnf module provides nodejs
sudo dnf module enable nodejs:20
sudo dnf module install nodejs
```

`dnf module list` menampilkan modul beserta stream, profile, dan ringkasannya; bentuk `dnf module list module-name` menampilkan stream untuk modul tertentu beserta statusnya. `dnf module info` memberi rincian profil dan paket, dengan format `module-name:stream` untuk stream tertentu dan opsi `--profile` untuk paket tiap profil. `dnf module provides` menunjukkan modul mana yang menyediakan sebuah paket.

RHEL 9.0 dikirim tanpa modul. Untuk rilis berikutnya, default module stream tidak didefinisikan otomatis dan harus ditentukan manual lewat berkas konfigurasi di direktori `/etc/dnf/modules.defaults.d/`. Sesuaikan nomor stream dengan yang tersedia di repositori Anda. Mengganti stream pada server yang sudah berjalan dapat menurunkan atau mengganti paket terpasang, jadi uji di VM dan catat pilihan stream dalam dokumentasi.

## Pemeriksaan paket setelah transaksi

```bash
rpm -q nginx
rpm -qi nginx | head -5
rpm -V nginx
```

Contoh output (nilai dapat berbeda):

```text
$ rpm -q nginx
nginx-1.20.1-16.el9.x86_64
$ sudo dnf needs-restarting -r
Core libraries or services have been updated since boot-up:
  * kernel
Reboot is required to fully utilize these updates.
```

## Referensi

Manual `dnf` (1) dan `dnf.conf` (5), serta panduan *Managing Software Packages* dalam *Configuring Basic System Settings* untuk RHEL 9 dan *Distribution of Content in RHEL 9* dalam *Managing Software with the DNF Tool*.

## Checklist

- [ ] Daftar transaksi dan dependensi dibaca sebelum `install`, `remove`, atau `update`.
- [ ] `dnf search`, `dnf search all`, `dnf info`, dan `dnf provides` dipakai sesuai kebutuhan pencarian.
- [ ] Daftar paket disimpan dan snapshot tersedia sebelum perubahan besar.
- [ ] Reboot direncanakan untuk pembaruan kernel dan layanan inti, serta `uname` dipakai untuk mengecek kernel aktif.
- [ ] Riwayat transaksi dipahami tanpa dianggap pengganti backup.
- [ ] Peran BaseOS, AppStream, modul, stream, dan profile dipahami sebelum mengganti stream.

Pelajaran terkait: [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Guided Exercise: DNF](/system-administration/099-guided-exercise-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
