# Mengelola Permission File dari Command Line

Mode sebuah file bisa diubah dari baris perintah dengan `chmod`, yang secara harfiah berarti *change mode*. Kepemilikan dipindahkan dengan `chown`, sedangkan `chgrp` hanya mengganti grup. Pelajaran ini membandingkan dua notasi `chmod`, menjelaskan aturan siapa boleh mengganti pemilik atau grup, dan menunjukkan cara melakukan perubahan rekursif tanpa merusak file yang seharusnya tetap privat.

## Notasi simbolik

Bentuk umumnya adalah `chmod Who/What/Which file|directory`. Jika kelompok user tidak disebut, `chmod` memakai `a`, yaitu semua kelompok.

| Who | Kelompok |
| --- | --- |
| `u` | Owner file |
| `g` | Anggota grup pemilik file |
| `o` | User lain, bukan owner dan bukan anggota grup |
| `a` | Ketiga kelompok di atas |

| What | Operasi |
| --- | --- |
| `+` | Menambah izin |
| `-` | Mencabut izin |
| `=` | Menetapkan tepat seperti yang ditulis |

| Which | Mode |
| --- | --- |
| `r` | Baca pada file, daftar pada direktori |
| `w` | Tulis pada file atau direktori |
| `x` | Eksekusi pada file, masuk dan mengakses isi direktori |
| `X` | Eksekusi khusus untuk direktori, atau untuk file bila salah satu bit eksekusi sudah aktif |

Dengan notasi ini Anda tidak perlu menulis ulang seluruh triplet. Cukup sentuh bit yang berubah.

```bash
chmod go-rw dokumen.pdf
chmod a+x skrip.sh
chmod u+x skrip.sh
chmod g-w laporan.txt
chmod o-rwx rahasia.txt
chmod u=rwx,g=rx,o= /opt/app/run.sh
```

Tanda `=` mengganti seluruh triplet untuk kelompok itu, jadi `o=` mencabut semua bit other termasuk `x`. Huruf `X` kapital berguna pada perubahan rekursif: direktori mendapat bit eksekusi, file teks tidak ikut menjadi executable, tetapi file yang sebelumnya sudah executable mempertahankan bitnya.

```bash
chmod -R g+rwx /home/pandu/myfolder
sudo chmod -R g+rwX /srv/data
```

Hati-hati, karena `X` tetap menambah eksekusi pada file yang sudah memiliki salah satu bit eksekusi.

## Notasi oktal

Bentuknya `chmod ### file|directory`, dengan tiga digit untuk owner, group, dan other, atau empat digit bila menyertakan bit khusus. Setiap digit dihitung dari 0, lalu tambahkan 4 untuk read, 2 untuk write, dan 1 untuk execute. Angka `644` berarti `rw-r--r--`, sedangkan `750` berarti `rwxr-x---`.

Konversi tiga triplet ke digit oktal memakai bobot `r=4`, `w=2`, `x=1`:

```mermaid
flowchart LR
  U["u owner - rwx - 111"] -->|"4+2+1"| U7["7"]
  G["g grup - rw- - 110"] -->|"4+2+0"| G6["6"]
  O["o other - r-- - 100"] -->|"4+0+0"| O4["4"]
  U7 --> M["Mode 764"]
  G6 --> M
  O4 --> M
```

```bash
chmod 644 contoh.txt
chmod 750 sampledir
chmod 600 ~/.ssh/id_ed25519
chmod 755 /opt/app/run.sh
```

Pakai oktal bila Anda ingin menetapkan mode lengkap, dan simbolik bila hanya mengubah satu atau dua bit. Mode `777` bukan jalan pintas ketika akses ditolak: ia membuka baca, tulis, dan eksekusi untuk semua user, melemahkan keamanan, serta sering menutupi kesalahan owner atau grup.

> [!WARNING]
> Hindari `chmod 777` sebagai solusi cepat. Perbaiki pemilik, grup, atau keanggotaan grup yang menjadi akar masalah.

## Mengganti pemilik dan grup

Secara default, pembuat file menjadi owner dan grup primernya menjadi grup pemilik. Karena grup primer biasanya privat, izin berbasis grup sering memerlukan perubahan grup pemilik.

Hanya root yang dapat mengganti owner file. Owner dan root dapat mengganti grup, tetapi user biasa hanya boleh memindahkan grup ke grup yang ia ikuti. `chown <user>` mengganti owner, `chown :<grup>` mengganti grup, dan `chown <user>:<grup>` mengganti keduanya. `chgrp` melakukan hal yang sama seperti `chown :<grup>`, tanpa titik dua.

```bash
sudo chown operator app.conf
sudo chown :admins Gambar
sudo chown visitor:guests Gambar
sudo chgrp pengembang /srv/shared
sudo chown operator:pengembang /srv/project/catatan.txt
sudo chown root:root /etc/konfigurasi.conf
```

Ada sintaks lama yang memisahkan owner dan grup dengan titik, misalnya `chown owner.group filename`. Red Hat menyarankan tetap memakai titik dua, karena titik adalah karakter sah dalam nama user sehingga perintah bisa salah menafsirkan argumen sebagai nama file.

Untuk aplikasi web, biasanya hanya direktori unggahan atau cache yang perlu dimiliki oleh user layanan. Kode program sebaiknya tetap milik root agar proses yang diretas tidak langsung bisa mengubah kode.

## Perubahan rekursif

Opsi `-R` menerapkan perubahan ke seluruh isi direktori.

```bash
sudo chown -R apache:apache /var/www/app/uploads
sudo chmod -R u=rwX,g=rX,o= /srv/data
```

Perubahan rekursif cepat tetapi mudah merusak file yang seharusnya tetap privat atau executable. Periksa target terlebih dahulu dengan `ls -ld` dan `find`.

> [!CAUTION]
> `chmod -R` dan `chown -R` mengubah seluruh isi direktori tanpa konfirmasi. Pastikan path dan akun tujuan benar sebelum menjalankannya.

## Memverifikasi hasil

```bash
ls -l /srv/project/catatan.txt
sudo -u operator cat /srv/project/catatan.txt
sudo -u tamu ls /srv/data
```

> [!TIP]
> Simpan keluaran `ls -l` sebelum perubahan agar mode lama dapat dikembalikan bila hasilnya tidak sesuai.

## Referensi

Man page `ls`(1), `chmod`(1), `chown`(1), dan `chgrp`(1).

## Checklist

- [ ] Anda dapat mengubah satu bit dengan notasi simbolik dan menetapkan mode lengkap dengan oktal.
- [ ] Anda dapat mengganti pemilik dan grup dengan `chown` serta `chgrp`.
- [ ] Anda tahu kapan `X` kapital dipakai pada `chmod -R`.
- [ ] Anda memeriksa target sebelum menjalankan perubahan rekursif.
- [ ] Anda memverifikasi hasil dengan `ls -l` dan `sudo -u`.

Pelajaran terkait: [Menafsirkan Permission Filesystem Linux](/system-administration/050-menafsirkan-permission-filesystem-linux), [Guided Exercise: Mengelola Permission File](/system-administration/053-guided-exercise-mengelola-permission-file), dan [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file).
