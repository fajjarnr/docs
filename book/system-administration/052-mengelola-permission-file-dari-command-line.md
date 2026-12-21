# Mengelola Permission File dari Command Line

Setelah memahami cara membaca mode file, langkah berikutnya adalah mengubahnya dengan aman. RHEL 9 menyediakan `chmod` untuk mode, `chown` untuk pemilik dan grup, serta `chgrp` untuk grup saja. Pelajaran ini membahas kedua notasi `chmod`, cara mengganti kepemilikan, dan kebiasaan yang mencegah kerusakan akibat perubahan rekursif.

## chmod dengan notasi simbolik

Notasi simbolik menyebut kelompok yang diubah (`u`, `g`, `o`, `a`), operator (`+`, `-`, `=`), dan bit (`r`, `w`, `x`). Gunakan notasi ini saat hanya perlu menambah atau mencabut satu bit tanpa menyentuh bit lain.

```bash
chmod u+x skrip.sh
chmod g-w laporan.txt
chmod o-rwx rahasia.txt
chmod u=rwx,g=rx,o= /opt/app/run.sh
chmod a+r /srv/panduan.txt
```

`=` menetapkan triplet persis seperti yang ditulis. Perintah `chmod u=rwx,g=rx,o= /opt/app/run.sh` mencabut semua bit other, termasuk `x`.

## chmod dengan notasi oktal

Notasi oktal menulis ketiga triplet sekaligus. Setiap bit bernilai 4 untuk read, 2 untuk write, dan 1 untuk execute, lalu dijumlahkan per kelompok. Angka `755` berarti `rwxr-xr-x`, dan `640` berarti `rw-r-----`.

```bash
chmod 644 catatan.txt
chmod 600 ~/.ssh/id_ed25519
chmod 755 /opt/app/run.sh
chmod 750 /srv/data
chmod 700 /home/operator/rahasia
```

Gunakan oktal saat ingin menetapkan mode lengkap dan simbolik saat ingin perubahan kecil. Penting untuk tidak asal memberi `777` ketika akses ditolak. Mode `777` membuka baca, tulis, dan eksekusi untuk semua user, melemahkan keamanan, dan sering menutupi pemilik atau grup yang salah.

> [!WARNING]
> Hindari `chmod 777` sebagai jalan pintas. Perbaiki pemilik, grup, atau keanggotaan grup yang menjadi akar masalah.

## Mengubah pemilik dan grup

`chown` mengganti pemilik dan dapat sekaligus mengganti grup dengan format `user:group`. `chgrp` hanya mengganti grup. Hanya root yang dapat memindahkan kepemilikan file ke user lain.

```bash
sudo chown operator:developers /srv/project/catatan.txt
sudo chgrp developers /srv/shared
sudo chown root:root /etc/konfigurasi.conf
```

Untuk file aplikasi web, biasanya hanya direktori unggahan atau cache yang perlu dimiliki user layanan, sementara kode program tetap milik root agar proses yang diretas tidak dapat mengubah kode.

## Perubahan rekursif

Opsi `-R` menerapkan perubahan ke seluruh isi direktori. Perubahan rekursif cepat, tetapi mudah merusak file yang seharusnya tetap privat atau executable.

```bash
sudo chown -R apache:apache /var/www/app/uploads
sudo chmod -R u=rwX,g=rX,o= /srv/data
```

Perhatikan `X` kapital pada contoh `chmod`: bit execute hanya diberikan ke direktori dan file yang sudah executable, sehingga file teks tidak ikut menjadi executable.

> [!CAUTION]
> `chmod -R` dan `chown -R` mengubah seluruh isi direktori tanpa konfirmasi. Periksa target dengan `ls -ld` dan `find`, serta pastikan path dan user yang dituju benar sebelum menjalankannya.

## Memverifikasi hasil

Setelah perubahan, periksa mode dan uji dari identitas yang bersangkutan.

```bash
ls -l /srv/project/catatan.txt
sudo -u operator cat /srv/project/catatan.txt
sudo -u tamu ls /srv/data
```

> [!TIP]
> Simpan keluaran `ls -l` sebelum perubahan agar mode lama dapat dikembalikan bila hasilnya tidak sesuai.

## Checklist

- [ ] Anda dapat mengubah satu bit dengan notasi simbolik dan menetapkan mode lengkap dengan oktal.
- [ ] Anda dapat mengganti pemilik dan grup dengan `chown` serta `chgrp`.
- [ ] Anda tahu kapan `X` kapital dipakai pada `chmod -R`.
- [ ] Anda memeriksa target sebelum menjalankan perubahan rekursif.
- [ ] Anda memverifikasi hasil dengan `ls -l` dan `sudo -u`.

Pelajaran terkait: [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux), [Guided Exercise: Mengelola Permission File](/system-administration/053-guided-exercise-mengelola-permission-file), dan [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file).
