# Mencatat file dan versi paket

Setelah sistem bisa boot, tidak ada lagi buku yang memberi urutan perintah untuk setiap perubahan. LFS tidak menyertakan manajemen paket, jadi Anda perlu cara mencatat file yang terpasang, versi paket, dan opsi build. Tanpa catatan, pembaruan atau penghapusan paket akan menjadi tebak-tebakan.

## Mengapa pencatatan penting

Bayangkan Anda ingin memperbarui OpenSSL atau menghapus paket yang tidak dipakai. Tanpa daftar file, Anda tidak tahu file mana yang milik paket itu. Tanpa catatan versi, Anda tidak tahu apakah sistem terdampak advisory keamanan. Tanpa catatan opsi configure, Anda sulit mereproduksi build yang sama.

Buku LFS 8.2 menyebut beberapa pendekatan: mengandalkan ingatan, install ke direktori terpisah, symlink style, package manager berbasis database, dan snapshot. Untuk sistem pribadi, cara paling sederhana yang cukup adalah mencatat daftar file per paket di direktori khusus.

## Mencatat file dengan penanda waktu

Sebelum `make install`, buat file penanda. Setelah instalasi, cari file yang lebih baru dari penanda:

```bash
mkdir -pv /var/lib/lfs-packages
touch /tmp/install-marker
make install
find /usr /etc /var -xdev \( -type f -o -type l \) -newer /tmp/install-marker \
  | sort > /var/lib/lfs-packages/<paket>-<versi>.files
rm -f /tmp/install-marker
```

Penjelasan:

- `-xdev` membatasi pencarian pada filesystem yang sama, tidak masuk ke mount `/proc`, `/sys`, atau partisi lain.
- `-type f -o -type l` mencatat file biasa dan symlink; Anda bisa menambah `-type d` jika perlu.
- `-newer` membandingkan waktu modifikasi dengan penanda.
- File hasil disimpan di `/var/lib/lfs-packages/`.

Keterbatasan metode penanda: file yang timestamp aslinya dipertahankan oleh `install` atau paket bisa terlewat. Untuk paket penting, gunakan snapshot sebelum dan sesudah.

## Mencatat file dengan snapshot sebelum dan sesudah

```bash
find /usr /etc /var -xdev -printf '%y %p\n' | sort > /tmp/files-before.txt
make install
find /usr /etc /var -xdev -printf '%y %p\n' | sort > /tmp/files-after.txt
comm -13 /tmp/files-before.txt /tmp/files-after.txt \
  > /var/lib/lfs-packages/<paket>-<versi>.files
```

`comm -13` menampilkan baris yang hanya ada di file setelah instalasi. Awalan `%y` mencatat tipe file, sehingga Anda bisa membedakan file biasa, direktori, dan symlink.

Metode ini lebih lambat karena memindai seluruh sistem, tetapi lebih akurat dan bisa dijalankan otomatis sebelum dan sesudah build.

## Mencatat metadata paket

Daftar file saja belum cukup. Buat file metadata sederhana, misalnya `/var/lib/lfs-packages/<paket>-<versi>.info`:

```text
nama=openssl
versi=3.5.2
diunduh=2026-12-30
url=https://www.openssl.org/source/openssl-3.5.2.tar.gz
sha256=<sha256-arsip>
configure=--prefix=/usr --openssldir=/etc/ssl --libdir=lib shared zlib-dynamic
patch=-
catatan=CA sertifikat belum dipasang; perlu make-ca dari BLFS
```

Informasi yang berguna:

- Nama dan versi.
- URL sumber dan checksum.
- Opsi configure atau build yang dipakai.
- Patch yang diterapkan.
- Tanggal pemasangan.
- Catatan khusus, misalnya konfigurasi yang perlu digabung saat upgrade.

Buat juga indeks sederhana yang berisi satu baris per paket agar mudah dilihat:

```bash
ls /var/lib/lfs-packages/*.info | while read -r f; do
  grep -E '^(nama|versi)=' "$f" | paste -sd' '
done
```

## Mencari pemilik file

Dengan daftar file per paket, Anda bisa mencari paket pemilik sebuah file:

```bash
grep -l '^/usr/bin/openssl$' /var/lib/lfs-packages/*.files
```

Untuk melihat semua file yang dimiliki satu paket:

```bash
less /var/lib/lfs-packages/openssl-3.5.2.files
```

Saat menghapus paket, baca daftar file dan periksa dependensi sebelum menghapus. Jangan menghapus file yang juga dipakai paket lain. Cara aman adalah membangun ulang atau menguji di VM terpisah.

## Menjaga catatan tetap hidup

- Catat setiap paket yang dipasang, termasuk paket dari BLFS.
- Perbarui catatan saat mengubah konfigurasi penting.
- Simpan catatan di luar sistem juga, misalnya di repositori Git atau arsip backup, agar tidak hilang saat sistem rusak.
- Bandingkan daftar paket dengan advisory keamanan secara berkala.

## Ringkasan

Pencatatan file dan versi adalah pengganti paling sederhana untuk package manager. Gunakan penanda waktu atau snapshot untuk menghasilkan daftar file, simpan metadata sumber dan opsi build, dan buat cara mencari pemilik file. Disiplin ini membuat upgrade dan pembersihan jauh lebih aman.

Daftar periksa singkat:

- [ ] Direktori catatan paket sudah dibuat, misalnya `/var/lib/lfs-packages`.
- [ ] Setiap paket yang dipasang punya file daftar file dan metadata.
- [ ] Saya bisa mencari paket pemilik sebuah file dengan daftar catatan.
- [ ] Catatan disimpan juga di luar sistem.
- [ ] Saya tahu keterbatasan pencatatan berbasis timestamp.
