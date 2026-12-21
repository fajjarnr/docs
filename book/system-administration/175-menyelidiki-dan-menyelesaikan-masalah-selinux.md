# Menyelidiki dan Menyelesaikan Masalah SELinux

Penolakan SELinux bukan akhir dari layanan. Setiap penolakan meninggalkan jejak di audit log yang menunjukkan sumber, target, dan jenis akses. Pelajaran ini membahas cara membaca AVC, menerjemahkannya menjadi diagnosis, memilih perbaikan paling sempit, dan memakai kebijakan kustom hanya bila diperlukan.

## Membaca pesan AVC

Cari penolakan terbaru setelah mereproduksi masalah:

```bash
sudo ausearch -m avc -ts recent
sudo ausearch -m AVC,USER_AVC,SELINUX_ERR,USER_SELINUX_ERR -ts recent -i
```

Contoh output (nilai dapat berbeda):

```text
type=AVC msg=audit(1792560137.412:253): avc:  denied  { read } for  pid=2411 comm="httpd" name="index.html" scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:default_t:s0 tclass=file permissive=0
```

Baca `denied` untuk jenis akses, `scontext` untuk domain proses, `tcontext` untuk label target, dan `tclass` untuk jenis objek. Pada contoh, `httpd_t` tidak diizinkan membaca file `default_t`. Perbaikannya adalah melabeli `/webapp` dan menjalankan `restorecon`, bukan melonggarkan kebijakan.

## Menerjemahkan dengan sealert dan audit2why

Paket `setroubleshoot-server` menyediakan `sealert`, yang menyarankan penyebab dan perbaikan:

```bash
sudo dnf install -y setroubleshoot-server
sudo sealert -l "*"
```

`audit2why` menjelaskan aturan yang relevan dari AVC, sedangkan `audit2allow` menyusun usulan izin:

```bash
sudo ausearch -m avc -ts recent | audit2why
sudo ausearch -m avc -ts recent | audit2allow -M myapp
cat myapp.te
```

Saran `sealert` sering menyebut `audit2allow` dan `semodule`, tetapi itu bukan langkah pertama. Periksa apakah masalahnya label file, label port, boolean, atau salah konfigurasi aplikasi.

## Memilih perbaikan paling sempit

Urutan diagnosis yang aman: baca AVC, tentukan jenis masalah, perbaiki dengan perubahan terkecil, lalu uji ulang. Untuk target file, gunakan `semanage fcontext` lalu `restorecon`. Untuk port, gunakan `semanage port`. Untuk fitur opsional layanan, cari boolean dengan `getsebool -a`.

Jika perbaikan label atau boolean selesai, pastikan tidak ada AVC baru setelah permintaan diuji. Jangan membiarkan mode permissive sebagai pengganti perbaikan.

> [!WARNING]
> `setenforce 0` hanya untuk diagnosis jangka pendek. Selama permissive, akses terlarang tetap diizinkan dan hanya dicatat. Kembalikan ke enforcing setelah bukti dikumpulkan.

## Kebijakan kustom sebagai pilihan terakhir

Jika aplikasi khusus tidak memiliki tipe atau boolean yang sesuai, modul kustom dapat dibuat dari AVC. `audit2allow -M myapp` menghasilkan `myapp.te` dan `myapp.pp` di direktori kerja saat ini. Baca `myapp.te` sebelum memasang:

```bash
cat myapp.te
sudo semodule -i myapp.pp
sudo semodule -l | grep myapp
```

Modul yang memuat aturan terlalu luas, misalnya akses ke seluruh `user_home_t` atau `etc_t`, dapat membuka data sensitif untuk semua layanan. Pilih aturan paling sempit, uji di lab, dokumentasikan, dan hapus dengan `sudo semodule -r myapp` bila tidak diperlukan.

> [!CAUTION]
> Jangan memasang keluaran `audit2allow` secara membabi buta dan jangan menonaktifkan SELinux untuk menyelesaikan satu layanan. Kebijakan kustom berlaku bagi seluruh sistem dan memerlukan tinjauan.

## Relabel dan verifikasi

Jika label banyak file mencurigakan atau sistem sebelumnya memakai `disabled`, relabel seluruh filesystem dapat diperlukan:

```bash
sudo touch /.autorelabel
sudo reboot
```

Proses ini berjalan saat boot dan dapat lama pada disk besar; siapkan akses konsol. Setelah boot, periksa `getenforce`, ulangi skenario yang gagal, dan cari AVC baru dengan `sudo ausearch -m avc -ts recent`. Jika tidak ada penolakan baru dan akses berhasil, perubahan selesai.

## Checklist

- [ ] AVC dibaca setelah masalah direproduksi, bukan sebelum.
- [ ] `scontext`, `tcontext`, `tclass`, dan jenis akses diidentifikasi.
- [ ] Label, port, atau boolean dipilih sebelum `audit2allow`.
- [ ] Modul kustom ditinjau `.te`-nya dan hanya dipasang bila perlu.
- [ ] `getenforce` kembali `Enforcing` dan tidak ada AVC baru setelah perbaikan.

Pelajaran terkait: [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Guided Exercise: Troubleshooting SELinux](/system-administration/176-guided-exercise-troubleshooting-selinux).
