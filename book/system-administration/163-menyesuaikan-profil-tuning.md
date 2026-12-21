# Menyesuaikan Profil Tuning

Performa sistem tidak ditentukan oleh satu parameter ajaib. `tuned` menyediakan kumpulan pengaturan siap pakai untuk beban kerja tertentu, sehingga Anda dapat memulai dari profil yang terukur alih-alih menyalin nilai `sysctl` dari forum. Pelajaran ini membahas cara memilih, menerapkan, dan mengembalikan profil tuned di RHEL 9.

## Peran tuned dan profil

Layanan `tuned` aktif secara default di RHEL 9. Daemon ini menyesuaikan beberapa pengaturan sekaligus, seperti governor CPU, parameter kernel, dan perilaku I/O, sesuai profil yang dipilih. Profil adalah titik awal berdasarkan asumsi beban kerja, bukan jaminan bahwa aplikasi akan lebih cepat.

Beberapa profil yang umum tersedia antara lain `balanced` untuk beban campuran, `throughput-performance` untuk pekerjaan yang mengutamakan jumlah pekerjaan selesai, `latency-performance` untuk respons rendah, serta `virtual-guest` dan `virtual-host` untuk lingkungan virtual. Nama dan isi profil dapat berbeda antar rilis, jadi periksa daftar di sistem Anda.

## Melihat profil aktif dan rekomendasi

Periksa kondisi saat ini sebelum mengubah apa pun:

```bash
systemctl is-active tuned
tuned-adm active
tuned-adm recommend
```

Contoh output (nilai dapat berbeda):

```text
$ tuned-adm active
Current active profile: virtual-guest
$ tuned-adm recommend
virtual-guest
```

`tuned-adm recommend` memberi saran berdasarkan deteksi sistem, misalnya virtual machine. Rekomendasi itu tetap perlu diuji dengan beban nyata. Untuk melihat seluruh profil yang terpasang, jalankan `tuned-adm list`.

## Menerapkan dan mengembalikan profil

Terapkan satu profil, lalu periksa apakah perubahan aktif:

```bash
sudo tuned-adm profile throughput-performance
tuned-adm active
```

Contoh output (nilai dapat berbeda):

```text
Current active profile: throughput-performance
```

Profil aktif disimpan tuned dan tetap berlaku setelah reboot. Selalu catat profil awal agar dapat dikembalikan. Untuk melihat detail profil yang sedang dipakai, gunakan `tuned-adm profile_info`.

Kembalikan profil dengan nama yang Anda catat, misalnya:

```bash
sudo tuned-adm profile virtual-guest
tuned-adm active
```

Jangan berasumsi `balanced` adalah profil awal. Di virtual machine, profil awal sering `virtual-guest`.

## Mengukur hasil dan menghindari tumpang tindih

Perubahan profil hanya bermakna jika dibandingkan dengan baseline pada beban yang sama. Catat load average, pemakaian CPU, dan metrik aplikasi sebelum serta sesudah perubahan. Jika angka tidak membaik, kembalikan profil semula dan catat hasilnya.

Hindari menumpuk perubahan manual di `/etc/sysctl.d/` tanpa memahami parameter yang juga diatur profil. Saat profil berganti, sebagian nilai dapat tertimpa. Catat setiap perubahan, ubah satu hal dalam satu waktu, dan siapkan akses konsol sebelum mengubah sistem yang dikelola jarak jauh.

> [!TIP]
> Ambil baseline terlebih dahulu dan simpan nama profil awal. Profil yang tidak terbukti membantu sebaiknya dikembalikan, bukan dipertahankan karena terlihat lebih cepat.

> [!WARNING]
> Mengganti profil pada server produksi dapat mengubah perilaku CPU dan I/O. Lakukan pada jendela perubahan, uji dengan beban perwakilan, dan pastikan Anda dapat kembali ke profil awal.

## Checklist

- [ ] Profil awal dan rekomendasi dicatat sebelum perubahan.
- [ ] Profil dipilih berdasarkan beban kerja, bukan nama yang terdengar cepat.
- [ ] `tuned-adm active` menunjukkan profil yang diinginkan setelah perubahan.
- [ ] Hasil diukur dengan beban yang sama dan dibandingkan dengan baseline.
- [ ] Profil awal dapat dikembalikan bila hasil tidak membaik.

Pelajaran terkait: [Guided Exercise: Profil Tuning](/system-administration/164-guided-exercise-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Lab: Menyetel Performa Sistem](/system-administration/167-lab-menyetel-performa-sistem).
