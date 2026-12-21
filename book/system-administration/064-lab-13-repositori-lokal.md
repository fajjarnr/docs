# Lab 13: Mengelola Paket dan Repositori

Pada lab ini Anda berperan sebagai administrator yang merapikan repositori dan paket di satu server lab. Tujuannya bukan sekadar memasang aplikasi, tetapi bisa menjelaskan dari mana paket berasal, mengapa sebuah repo aktif atau nonaktif, dan bagaimana membatalkan perubahan bila perlu.

## Skenario, tujuan, dan prasyarat

Server lab Anda memiliki beberapa repositori aktif, termasuk satu repo tambahan yang belum dipakai. Tugas Anda:

- Menonaktifkan sementara satu repo tanpa menghapus berkasnya.
- Memasang satu paket yang berasal dari repo tertentu secara eksplisit.
- Memverifikasi tanda tangan dan asal paket.
- Menghapus paket yang tidak lagi dipakai beserta alasan dan catatan rollback.

Gunakan VM RHEL 9 berlangganan atau repo lokal yang sudah disiapkan. Lihat daftar repo:

```bash
dnf repolist --all
ls /etc/yum.repos.d/
```

Pilih satu repo yang aman untuk dinonaktifkan sementara, misalnya repo opsional, bukan repo BaseOS atau AppStream. Jika ingin memakai repo tambahan, pilih paket kecil yang tidak menjadi dependensi layanan penting, misalnya `nano` atau `tree`. Jangan mengubah repo inti tanpa memahami dampaknya pada pembaruan keamanan.

## Tugas

1. Dokumentasikan kondisi awal: repo aktif, versi RHEL, dan daftar paket. Simpan di berkas kerja di `/root`.

2. Nonaktifkan satu repo dengan `dnf config-manager --set-disabled <repo-id>`, lalu buktikan hasilnya dengan `dnf repolist` dan `dnf repolist --all`. Jangan menghapus berkas `.repo`-nya.

3. Pasang satu paket dengan hanya mengaktifkan repo yang Anda pilih pada perintah tersebut, misalnya `dnf --disablerepo="*" --enablerepo=<repo-id> install <paket>`. Baca dulu daftar paket dan dependensi yang akan ditarik.

4. Verifikasi provenance dan tanda tangan. Tunjukkan dari repo mana paket berasal, berkas apa yang dimilikinya, apakah checksum-nya cocok, dan kapan transaksinya tercatat. Minimal periksa dengan `rpm -qi`, `rpm -ql`, `rpm -V`, `dnf info`, dan `dnf history info`.

5. Putuskan apakah paket itu masih dibutuhkan. Jika tidak, hapus dengan `dnf remove` dan catat perintah serta nomor transaksi. Jika paket dipakai layanan, jangan dihapus; dokumentasikan alasan mempertahankannya. Aktifkan kembali repo yang tadi dinonaktifkan.

6. Tulis catatan akhir singkat: repo yang diubah, paket yang dipasang, bukti tanda tangan, keputusan penghapusan, dan langkah rollback bila perubahan ingin dibatalkan.

## Kriteria verifikasi dan deliverable

- `dnf repolist --all` menunjukkan status repo sesuai kondisi akhir yang Anda dokumentasikan.
- Bukti provenance cocok dengan repo yang Anda pilih, bukan repo lain yang tersedia.
- Catatan memuat perintah yang dijalankan, nomor transaksi DNF, dan alasan setiap keputusan.
- Ada prosedur rollback yang menyebut `dnf history undo` untuk transaksi terkait dan pengaktifan kembali repo.

## Cleanup

Aktifkan kembali repo yang dinonaktifkan, hapus paket uji jika tidak dibutuhkan, dan hapus berkas kerja sementara. Jalankan `dnf clean all` hanya jika metadata repo perlu disegarkan.

## Tugas lanjutan

Buat berkas `.repo` untuk repositori lokal dari direktori paket, dengan `gpgcheck=1` dan kunci yang sesuai, lalu buktikan paket dari repo itu bisa dicari dan dipasang. Jika kunci tidak tersedia, jelaskan mengapa `gpgcheck=0` bukan pilihan yang aman untuk produksi.
