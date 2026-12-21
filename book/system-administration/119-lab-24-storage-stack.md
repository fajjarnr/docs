# Lab 24: Storage Terenkripsi dan Stratis

Lab ini menggabungkan dua kebutuhan dalam satu server: direktori rahasia yang harus terenkripsi saat disk dicuri, dan direktori bersama yang membutuhkan snapshot sebelum perubahan berisiko. Anda akan membangun keduanya di perangkat lab terpisah, memverifikasi pemulihan, lalu menuliskan langkah pemulihan.

## Tujuan dan sumber daya

- Membangun volume LUKS dengan XFS dan mount permanen.
- Membangun pool Stratis dengan filesystem tipis dan snapshot.
- Membuktikan data dapat dipulihkan dari snapshot.
- Mendokumentasikan langkah pemulihan dan pembersihan.

Gunakan VM RHEL 9 lab dengan snapshot. Siapkan dua disk kosong, misalnya `/dev/vdb` untuk LUKS dan `/dev/vdc` untuk Stratis, atau disk tambahan yang dibagi menjadi dua partisi kosong. Jangan memakai disk sistem. Seluruh data di perangkat yang diformat akan hilang.

## Tugas

### Bagian A: volume terenkripsi

1. Siapkan `/dev/vdb` sebagai perangkat LUKS. Simpan passphrase di tempat aman dan catat UUID LUKS. Buat header backup di lokasi dengan izin ketat.
2. Buka perangkat dengan nama `cryptlab`, format XFS, mount di `/srv/secure`, dan tulis file uji.
3. Daftarkan perangkat di `/etc/crypttab` dan mount di `/etc/fstab`. Uji dengan menutup lalu membuka kembali mapper, menjalankan `mount -a`, dan memeriksa file uji.
4. Simpan bukti `lsblk -f`, `cryptsetup luksDump`, `findmnt /srv/secure`, dan checksum file uji.

### Bagian B: Stratis dan snapshot

1. Pasang paket Stratis bila belum ada, aktifkan `stratisd`, lalu buat pool `poollab` di `/dev/vdc`. Buat filesystem `fslab` dan mount di `/srv/share`.
2. Tulis beberapa file sebagai kondisi awal. Buat snapshot bernama `snap-awal`, lalu catat daftar snapshot dan ruang pool.
3. Ubah salah satu file dan hapus file lain di `/srv/share`.
4. Mount snapshot secara read-only di direktori sementara. Bandingkan isinya dengan kondisi awal, lalu salin kembali file yang terhapus ke `/srv/share`.
5. Unmount snapshot setelah verifikasi. Pastikan pool dan filesystem tetap sehat dan ruang tidak penuh.

## Kriteria verifikasi

Tunjukkan bukti berikut:

- `/srv/secure` ter-mount setelah mapper dibuka ulang dan data cocok dengan checksum.
- `/srv/secure` muncul di `findmnt` dan `lsblk -f` menunjukkan susunan LUKS di bawah XFS.
- `/srv/share` ter-mount dari `/dev/stratis/poollab/fslab`.
- Snapshot `snap-awal` berhasil di-mount read-only dan berisi file sebelum perubahan.
- File yang dihapus berhasil dipulihkan ke `/srv/share`.
- `sudo findmnt --verify` tidak melaporkan error fstab.

Contoh output (nilai dapat berbeda):

```text
$ sudo stratis filesystem list poollab
Name   Size   Physical   UUID                                   Created
fslab  1 TiB  546 MiB    a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d  Dec 21 2026
snap-awal 1 TiB 546 MiB  b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e  Dec 21 2026
$ findmnt /srv/share
TARGET     SOURCE                         FSTYPE OPTIONS
/srv/share /dev/stratis/poollab/fslab     xfs    rw,relatime,seclabel
```

Dasar LUKS ada di [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks), sedangkan Stratis dan VDO dibahas di [Stratis dan VDO](/system-administration/116-stratis-dan-vdo).

## Dokumentasi pemulihan dan pembersihan

Tulis prosedur singkat untuk operator berikutnya, mencakup:

- Cara menemukan UUID LUKS dan membuka mapper bila boot gagal.
- Lokasi cadangan header LUKS dan cara memulihkannya di perangkat pengganti.
- Cara membuat dan me-mount snapshot Stratis, serta batasnya: snapshot bukan backup jika pool atau disk rusak.
- Urutan memeriksa `lsblk -f`, `stratis pool list`, dan `journalctl -u stratisd` saat mount gagal.

Setelah dinilai, lakukan pembersihan:

```bash
sudo umount /srv/secure /srv/share
sudo cryptsetup close cryptlab
sudo stratis filesystem destroy poollab snap-awal
sudo stratis pool destroy poollab
```

> [!CAUTION]
> Jangan menjalankan `stratis pool destroy` sebelum semua filesystem dan snapshot di dalamnya dihancurkan, dan jangan menutup mapper LUKS saat masih ada mount aktif. Periksa `findmnt` dan `stratis filesystem list` sebelum membersihkan lab.

> [!WARNING]
> Seluruh data di `/dev/vdb` dan `/dev/vdc` akan hilang selama lab. Pastikan perangkat tersebut bukan disk sistem dan simpan passphrase di tempat aman; kehilangan passphrase berarti data tidak dapat dipulihkan.

Hapus entri lab dari `/etc/crypttab` dan `/etc/fstab`, lalu kembalikan VM ke snapshot. Jangan menghapus pool sebelum semua filesystem dan snapshot di dalamnya dihancurkan.

Pelajaran terkait: [Enkripsi Storage dengan LUKS](/system-administration/115-enkripsi-luks), [Stratis dan VDO](/system-administration/116-stratis-dan-vdo), dan [Perawatan dan Pemulihan Storage Berlapis](/system-administration/117-perawatan-storage-berlapis).
