# Menyesuaikan Profil Tuning

Performa sistem tidak ditentukan oleh satu parameter ajaib. `tuned` menyediakan kumpulan pengaturan siap pakai untuk beban kerja tertentu, sehingga Anda dapat memulai dari profil yang terukur alih-alih menyalin nilai `sysctl` dari forum. Pelajaran ini membahas perbedaan tuning statis dan dinamis, isi profil, pengelolaan lewat `tuned-adm`, dan pengelolaan lewat web console di RHEL 9.

## Tuning statis dan dinamis

Daemon `tuned` menyesuaikan pengaturan perangkat sesuai kebutuhan beban kerja. Ia melakukan penyesuaian secara statis dan dinamis memakai profil yang sudah ditentukan.

Pada tuning statis, pengaturan kernel dalam profil diterapkan saat layanan start, saat profil baru dipilih, atau saat boot. Nilainya tetap, tidak berubah mengikuti naik-turunnya aktivitas.

Pada tuning dinamis, daemon memantau aktivitas sistem dan mengubah parameter sesuai perilaku saat runtime, berangkat dari nilai awal profil yang dipilih. Perangkat penyimpanan misalnya sangat sibuk saat boot dan login, lalu hampir diam ketika pengguna hanya membuka browser atau email. CPU dan jaringan meningkat pada jam-jam sibuk. Daemon menaikkan pengaturan saat aktivitas tinggi dan menurunkannya saat aktivitas rendah.

Pengawasan dan penyesuaian dilakukan oleh dua jenis modul. Monitor plug-in menganalisis sistem; tuning plug-in memakai hasilnya untuk mengubah parameter.

- Monitor plug-in `disk` mengukur beban dari jumlah operasi I/O per perangkat disk.
- Monitor plug-in `net` mengukur beban dari jumlah paket yang dikirim per kartu jaringan.
- Monitor plug-in `load` mengukur beban CPU pada tiap CPU.

Tuning plug-in mengurus subsistem tertentu, antara lain `disk` untuk scheduler, spin-down timeout, dan advanced power management; `net` untuk kecepatan antarmuka serta Wake-on-LAN; dan `cpu` untuk governor serta latency.

Tuning dinamis secara default mati. Aktifkan dengan menetapkan `dynamic_tuning = 1` di `/etc/tuned/tuned-main.conf`. Jarak antarpembaruan dalam detik diatur dengan `update_interval` di file yang sama; nilainya harus kelipatan `sleep_interval`.

```text
# Dynamicaly tune devices, if disabled only static tuning will be used.
dynamic_tuning = 1
# Update interval for dynamic tunings (in seconds).
# It must be multiply of the sleep_interval.
update_interval = 10
```

## Kategori dan daftar profil

Paket `tuned` dapat dipasang dan diaktifkan dengan:

```bash
sudo dnf install tuned
sudo systemctl enable --now tuned
```

Profil yang disediakan terbagi atas profil penghemat daya dan profil peningkat performa. Kelompok kedua mencakup profil untuk latency rendah pada storage dan jaringan, throughput tinggi, performa mesin virtual, dan performa host virtualisasi.

Profil yang didistribusikan bersama RHEL 9:

| Profil | Tujuan |
| --- | --- |
| `balanced` | Kompromi antara penghematan daya dan performa |
| `powersave` | Penghematan daya maksimum |
| `throughput-performance` | Throughput maksimum |
| `accelerator-performance` | Sama seperti `throughput-performance`, dengan latency di bawah 100 μs |
| `latency-performance` | Latency rendah untuk server dengan konsumsi daya sebagai pengorbanannya |
| `network-throughput` | Turunan `throughput-performance` dengan parameter jaringan tambahan untuk throughput maksimum |
| `network-latency` | Turunan `latency-performance` dengan parameter jaringan tambahan untuk latency rendah |
| `desktop` | Turunan `balanced` untuk respons aplikasi interaktif yang lebih cepat |
| `hpc-compute` | Turunan `latency-performance` untuk komputasi berkinerja tinggi |
| `virtual-guest` | Performa maksimum untuk sistem yang berjalan sebagai mesin virtual |
| `virtual-host` | Performa maksimum untuk sistem yang menjadi host mesin virtual |
| `intel-sst` | Untuk sistem dengan konfigurasi Intel Speed Select Technology; dipakai sebagai overlay |
| `optimize-serial-console` | Meningkatkan respons konsol serial; dipakai sebagai overlay |

## Anatomi profil

Profil disimpan di `/usr/lib/tuned` dan `/etc/tuned`. Tiap profil memiliki direktori sendiri yang berisi `tuned.conf` dan berkas pendukung bila ada. Bagian `[main]` dapat memuat ringkasan serta parameter `include` untuk mewarisi seluruh pengaturan profil lain. Bagian lain memakai tuning plug-in untuk mengubah parameter.

```text
[main]
summary=Optimize for running inside a virtual guest
include=throughput-performance

[sysctl]
vm.dirty_ratio = 30
vm.swappiness = 30
```

Pada contoh di atas, `virtual-guest` mewarisi `throughput-performance` lalu menimpa dua nilai kernel melalui plug-in `sysctl`. Untuk membuat atau mengubah profil, salin direktori dari `/usr/lib/tuned` ke `/etc/tuned` lalu sunting salinannya. Jika nama direktori sama ada di kedua lokasi, versi di `/etc/tuned` yang dipakai. Jangan pernah mengubah langsung file di `/usr/lib/tuned` karena direktori itu milik paket sistem.

## Mengelola profil dari command line

`tuned-adm` menanyakan pengaturan berjalan, mencantumkan profil, memberi rekomendasi, mengganti profil, atau mematikan tuning.

```bash
systemctl is-active tuned
tuned-adm active
tuned-adm list
tuned-adm recommend
tuned-adm profile throughput-performance
tuned-adm active
```

`tuned-adm active` menunjukkan profil yang sedang dipakai. `tuned-adm list` menampilkan profil bawaan maupun buatan sendiri. `tuned-adm profile_info` tanpa argumen menjelaskan profil aktif; dengan argumen, misalnya `tuned-adm profile_info network-latency`, ia menjelaskan profil tertentu. Rekomendasi dari `tuned-adm recommend` didasarkan pada ciri sistem, termasuk apakah mesin itu virtual dan kategori yang dipilih saat instalasi; mekanisme ini juga menentukan profil default setelah instalasi.

Untuk membatalkan pengaturan yang diterapkan profil, ganti ke profil lain atau matikan tuning:

```bash
sudo tuned-adm off
tuned-adm active
No current active profile.
```

Profil aktif disimpan dan tetap berlaku setelah reboot, jadi catat nama profil awal sebelum bereksperimen.

## Mengelola profil lewat web console

Web console juga dapat mengganti profil, tetapi hak biasa tidak cukup karena perubahan menyentuh parameter sistem. Masuk ke console, lalu klik tombol Limited access atau Turn on administrative access dan masukkan password saat diminta. Setelah hak naik, tombol berubah menjadi Administrative access.

Pilih menu Overview pada navigasi kiri. Kolom Performance profile menampilkan profil aktif. Klik tautan profil itu untuk membuka antarmuka Change performance profile, pilih profil yang sesuai dari daftar, lalu klik Change profile. Kembali ke halaman Overview untuk memastikan kolom Performance profile sudah menampilkan profil baru. Setelah selesai, turunkan hak kembali ke Limited access.

## Mengukur hasil dan menghindari tumpang tindih

Perubahan profil hanya bermakna jika dibandingkan dengan baseline pada beban yang sama. Catat load average, pemakaian CPU, dan metrik aplikasi sebelum serta sesudah perubahan. Jika angka tidak membaik, kembalikan profil semula dan catat hasilnya.

Hindari menumpuk perubahan manual di `/etc/sysctl.d/` tanpa memahami parameter yang juga diatur profil. Saat profil berganti, sebagian nilai dapat tertimpa. Catat setiap perubahan, ubah satu hal dalam satu waktu, dan siapkan akses konsol sebelum mengubah sistem yang dikelola jarak jauh.

> [!TIP]
> Ambil baseline terlebih dahulu dan simpan nama profil awal. Profil yang tidak terbukti membantu sebaiknya dikembalikan, bukan dipertahankan karena terlihat lebih cepat.

> [!WARNING]
> Mengganti profil pada server produksi dapat mengubah perilaku CPU dan I/O. Lakukan pada jendela perubahan, uji dengan beban perwakilan, dan pastikan Anda dapat kembali ke profil awal.

Rujukan: halaman manual `tuned(8)`, `tuned.conf(5)`, `tuned-main.conf(5)`, dan `tuned-adm(1)`, serta panduan *Monitoring and Managing System Status and Performance* di https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/monitoring_and_managing_system_status_and_performance/index.

## Checklist

- [ ] Bedakan tuning statis dan dinamis serta peran monitor dan tuning plug-in.
- [ ] Profil awal dan rekomendasi dicatat sebelum perubahan.
- [ ] Kenali profil yang didistribusikan RHEL 9 dan arti `include` dalam `tuned.conf`.
- [ ] Profil dipilih berdasarkan beban kerja, bukan nama yang terdengar cepat.
- [ ] `tuned-adm active` menunjukkan profil yang diinginkan setelah perubahan.
- [ ] Hasil diukur dengan beban yang sama dan dibandingkan dengan baseline.
- [ ] Profil awal dapat dikembalikan bila hasil tidak membaik.

Pelajaran terkait: [Guided Exercise: Profil Tuning](/system-administration/164-guided-exercise-profil-tuning), [Mempengaruhi Penjadwalan Proses](/system-administration/165-mempengaruhi-penjadwalan-proses), dan [Lab: Menyetel Performa Sistem](/system-administration/167-lab-menyetel-performa-sistem).
