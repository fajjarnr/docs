# Mengubah Mode Enforcement SELinux

SELinux menambahkan lapisan kontrol akses mandatory di atas izin file biasa. Saat layanan ditolak, administrator kadang tergoda langsung menonaktifkan SELinux. Pelajaran ini membahas tiga mode SELinux, cara memeriksa mode aktif, perpindahan sementara dengan `setenforce`, dan perubahan permanen di konfigurasi.

## Tiga mode SELinux

- `enforcing`: kebijakan ditegakkan. Akses yang tidak diizinkan ditolak dan dicatat sebagai AVC.
- `permissive`: pelanggaran tetap dicatat, tetapi akses diizinkan. Mode ini hanya untuk diagnosis.
- `disabled`: SELinux tidak dimuat sejak boot.

RHEL 9 menggunakan mode `enforcing` secara default. Izin Unix (DAC) tetap diperiksa lebih dulu, lalu SELinux memeriksa label proses dan target. Karena itu, `chmod 777` tidak memperbaiki penolakan SELinux.

## Memeriksa mode aktif

Gunakan `getenforce` untuk mode runtime dan `sestatus` untuk ringkasan lengkap:

```bash
getenforce
sestatus
```

Contoh output (nilai dapat berbeda):

```text
$ getenforce
Enforcing
$ sestatus
SELinux status:                 enabled
SELinuxfs mount:                /sys/fs/selinux
SELinux root directory:         /etc/selinux
Loaded policy name:             targeted
Current mode:                   enforcing
Mode from config file:          enforcing
Policy MLS status:              enabled
```

`Current mode` adalah mode yang berlaku sekarang, sedangkan `Mode from config file` adalah nilai yang akan dipakai saat boot berikutnya. Keduanya dapat berbeda setelah `setenforce`.

## Berpindah sementara dengan setenforce

Ubah mode runtime antara enforcing dan permissive dengan angka `1` dan `0`:

```bash
sudo setenforce 0
getenforce
sudo setenforce 1
getenforce
```

Contoh output (nilai dapat berbeda):

```text
$ getenforce
Permissive
$ getenforce
Enforcing
```

Perubahan ini tidak mengubah file konfigurasi dan hilang setelah reboot. `setenforce` tidak dapat mengubah mode menjadi `disabled`; jika SELinux sedang disabled, perintah ini juga tidak dapat mengaktifkannya.

> [!WARNING]
> Mode permissive membuka akses yang seharusnya ditolak walaupun pelanggaran tetap dicatat. Gunakan hanya untuk diagnosis dalam waktu terbatas, catat kapan dimulai, dan segera jalankan `sudo setenforce 1` setelah bukti AVC dikumpulkan.

## Mengubah mode permanen

Mode boot diatur di `/etc/selinux/config`. Buka file dengan hak root, misalnya `sudo vi /etc/selinux/config`, lalu periksa baris berikut:

```text
SELINUX=enforcing
SELINUXTYPE=targeted
```

Perubahan baru berlaku setelah reboot; verifikasi dengan `sestatus` setelah sistem menyala. Jangan mengubah `SELINUX=disabled` hanya untuk mengatasi satu layanan. Jika sistem sebelumnya disabled lalu diubah ke enforcing, siapkan relabel dengan menandai `/.autorelabel` sebelum reboot:

```bash
sudo touch /.autorelabel
sudo reboot
```

Proses relabel dapat memakan waktu, terutama pada disk besar.

## Memilih respons yang tepat

Saat layanan ditolak, kumpulkan AVC dengan `sudo ausearch -m avc -ts recent`, lalu perbaiki penyebabnya. Gunakan `restorecon` untuk label file yang salah, `semanage fcontext` untuk direktori nonstandar, `semanage port` untuk port, dan boolean hanya jika fitur diperlukan.

> [!CAUTION]
> Jangan menonaktifkan SELinux sebagai solusi permanen. Menonaktifkan perlindungan untuk seluruh sistem menutupi penyebab yang belum dipahami dan memperbesar dampak jika layanan disusupi.

## Checklist

- [ ] Mode aktif diperiksa dengan `getenforce` dan `sestatus`.
- [ ] Perpindahan sementara memakai `setenforce` dan dicatat waktunya.
- [ ] Kembali ke enforcing setelah diagnosis selesai.
- [ ] Perubahan permanen hanya dilakukan di `/etc/selinux/config` dengan rencana reboot dan relabel.
- [ ] Penolakan layanan diselesaikan melalui AVC, bukan dengan menonaktifkan SELinux.

Pelajaran terkait: [Guided Exercise: Mode SELinux](/system-administration/170-guided-exercise-mode-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
