# Menafsirkan Permission Filesystem Linux

Setiap file dan direktori di RHEL 9 memiliki pemilik user, grup pemilik, dan tiga kelompok izin: owner, group, serta other. Sebelum mengubah izin, Anda perlu membaca tampilan `ls -l` dan memahami aturan yang dipakai kernel saat memutuskan apakah suatu akses diizinkan. Pelajaran ini membahas cara menafsirkan permission dan jebakan yang sering menimbulkan salah paham.

## Anatomi keluaran ls -l

Jalankan `ls -l` pada file dan direktori untuk melihat mode, pemilik, dan grup.

```bash
ls -l /etc/hosts
ls -ld /srv
ls -l /home/operator
```

Contoh output (nilai dapat berbeda):

```text
$ ls -l /etc/hosts
-rw-r--r--. 1 root root 158 Jan 10 09:00 /etc/hosts
$ ls -ld /srv
drwxr-xr-x. 2 root root 6 Jan 10 09:00 /srv
```

Sepuluh karakter pertama adalah mode. Karakter pertama menyatakan jenis file: `-` untuk file biasa, `d` untuk direktori, `l` untuk symbolic link. Sembilan karakter berikutnya terbagi tiga: `rwx` untuk owner, `rwx` untuk group, dan `rwx` untuk other. Tanda `-` berarti bit itu tidak aktif. Tanda titik setelah mode menunjukkan file memiliki SELinux context, sedangkan tanda `+` menunjukkan adanya ACL. Keduanya dibahas di pelajaran lain.

## Arti read, write, dan execute

Arti `x` bergantung pada jenis objek yang diperiksa.

| Bit | Pada file | Pada direktori |
| --- | --- | --- |
| `r` | Membaca isi file | Melihat daftar nama di direktori |
| `w` | Mengubah isi file | Membuat, menghapus, atau mengganti nama entri |
| `x` | Menjalankan file sebagai program | Masuk ke direktori dan mengakses isinya |

Konsekuensinya, direktori dengan mode `r--` hanya bisa dilihat daftar namanya tetapi tidak bisa dimasuki, sehingga file di dalamnya tetap tidak dapat dibuka. Direktori dengan mode `--x` bisa ditembus bila nama file diketahui, tetapi daftar isinya tidak bisa dibaca.

Menghapus atau mengganti nama file ditentukan oleh izin tulis pada direktori induknya, bukan izin tulis pada file itu sendiri. Inilah alasan sticky bit di `/tmp` dipakai untuk melindungi file milik user lain.

## Urutan pemeriksaan akses

Kernel memeriksa identitas pemanggil secara berurutan: cocokkan owner, lalu group, lalu other, dan berhenti pada kecocokan pertama. Jika Anda adalah pemilik file, hanya triplet owner yang dipakai; bit group dan other tidak menambah akses. Jika Anda bukan pemilik tetapi anggota grup pemilik file, hanya triplet group yang dipakai.

Akses lewat path juga memerlukan bit `x` pada setiap direktori yang dilalui. Misalnya, membaca `/srv/shared/laporan.txt` memerlukan `x` pada `/`, `/srv`, `/srv/shared`, serta izin baca pada file tersebut. User `root` melewati pemeriksaan izin biasa, tetapi `root` tetap membutuhkan bit `x` untuk menembus direktori.

## Jebakan umum

- Mengira bit group berlaku untuk pemilik file. Pemilik selalu memakai triplet owner.
- Melupakan bahwa keanggotaan grup dibaca saat proses dimulai. User yang baru ditambahkan ke grup perlu login ulang agar keanggotaan efektif.
- Memberi `x` pada file teks lalu heran karena isinya tidak bisa dibaca user lain. `x` tidak memberi izin baca.
- Menguji akses dari shell root lalu menyimpulkan user lain juga bisa. Uji dengan `sudo -u <user> <perintah>`.

> [!TIP]
> Sebelum mengubah mode, catat kondisi awal dengan `ls -l`. Setelah perubahan, uji akses dari identitas yang benar dengan `sudo -u` agar hasilnya sesuai pengalaman user.

## Checklist

- [ ] Anda dapat menyebutkan arti karakter pertama dan tiga triplet mode pada `ls -l`.
- [ ] Anda dapat menjelaskan perbedaan arti `r`, `w`, `x` pada file dan direktori.
- [ ] Anda memahami urutan pemeriksaan owner, group, other, dan berhenti pada kecocokan pertama.
- [ ] Anda dapat menjelaskan mengapa penghapusan file bergantung pada izin direktori induk.
- [ ] Anda menguji akses dengan `sudo -u`, bukan hanya dari akun root.

Pelajaran terkait: [Mengelola Permission File dari Command Line](/system-administration/052-mengelola-permission-file-dari-command-line), [Mengelola Permission Default dan Akses File](/system-administration/054-mengelola-permission-default-dan-akses-file), dan [Lab: Mengontrol Akses File](/system-administration/056-lab-mengontrol-akses-file).
