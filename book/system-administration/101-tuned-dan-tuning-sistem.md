# Tuned dan Tuning Sistem

Setelah menemukan bottleneck, administrator sering tergoda menyalin parameter sysctl dari internet. Tuning yang tidak diukur hanya menambah risiko. Pelajaran ini membahas `tuned`, batas sumber daya, `sysctl`, dan cara mengubah konfigurasi sistem dengan aman di RHEL 9.

## Profil tuned

`tuned` menyesuaikan sejumlah parameter sistem untuk profil beban tertentu. Layanan ini umumnya aktif di RHEL 9. Lihat profil yang tersedia dan yang sedang aktif:

```bash
tuned-adm list
tuned-adm active
```

Contoh output (nilai dapat berbeda):

```text
$ tuned-adm active
Current active profile: virtual-guest
$ tuned-adm recommend
virtual-guest
```

Profil umum meliputi `balanced`, `throughput-performance`, `latency-performance`, `virtual-guest`, dan `network-latency`. Terapkan profil yang sesuai:

```bash
sudo tuned-adm profile throughput-performance
```

Profil bukan keajaiban. Ia mengubah beberapa sysctl, governor CPU, dan pengaturan I/O berdasarkan asumsi beban. Jika ragu, `balanced` adalah titik awal yang aman. Jangan menumpuk perubahan manual di atas profil tanpa memahami parameter mana yang ditimpa. Uji dengan beban nyata dan bandingkan hasilnya.

## Batas sumber daya proses

`ulimit` mengatur batas sumber daya untuk shell dan proses turunannya. Periksa nilai saat ini:

```bash
ulimit -a
ulimit -n
```

Batas file terbuka sering perlu dinaikkan untuk server web atau database. Aturan permanen ditulis di `/etc/security/limits.conf` atau file di `/etc/security/limits.d/`:

```text
myapp soft nofile 65536
myapp hard nofile 65536
```

Aturan `limits.conf` dibaca saat login dan berlaku untuk sesi PAM. Perubahan pada shell hanya berlaku untuk shell itu dan anaknya. Untuk mengubah batas proses yang sedang berjalan, gunakan `prlimit`:

```bash
sudo prlimit --pid 1234 --nofile=65536:65536
sudo prlimit --pid 1234
```

Layanan systemd tidak membaca `limits.conf` seperti login biasa. Atur `LimitNOFILE=` pada unit service, lalu jalankan `systemctl daemon-reload` dan restart layanan. Detail unit service ada di [Unit File dan Operasi Lanjut](/system-administration/046-unit-file-dan-operasi-lanjut).

> [!WARNING]
> Menaikkan `nofile` tanpa menemukan penyebab file terbuka menumpuk hanya menunda kehabisan deskriptor. Periksa juga kebocoran atau batas konkurensi aplikasi.

## Melihat file terbuka dengan lsof

Saat menaikkan batas file, ketahui dulu siapa yang membuka banyak file. `lsof` membantu:

```bash
sudo lsof -p 1234 | wc -l
sudo lsof +D /var/log
sudo lsof -i :443
```

Perintah pertama menghitung file terbuka milik proses, kedua menelusuri direktori, dan ketiga menunjukkan proses yang memakai port. Jika jumlah file mendekati batas, cari kebocoran deskriptor atau turunkan konkurensi. Menaikkan `nofile` tanpa investigasi hanya menunda masalah.

## sysctl

Parameter kernel diatur lewat `sysctl`. Lihat nilai tertentu atau cari parameter:

```bash
sysctl net.ipv4.ip_forward
sysctl -a | grep somaxconn
```

Ubah sementara:

```bash
sudo sysctl -w net.core.somaxconn=4096
```

Agar permanen, tulis file di `/etc/sysctl.d/`:

```bash
sudo tee /etc/sysctl.d/99-tuning.conf <<'EOF'
net.core.somaxconn = 4096
vm.swappiness = 10
EOF
sudo sysctl --system
```

Contoh output (nilai dapat berbeda):

```text
net.core.somaxconn = 4096
vm.swappiness = 10
```

Hanya ubah parameter yang Anda pahami dan punya alasan berdasarkan pengukuran. `vm.swappiness` rendah belum tentu lebih baik untuk semua beban. `net.core.somaxconn` hanya relevan jika ada banyak koneksi masuk. Catat setiap perubahan agar bisa dikembalikan. Sebelum menambah parameter baru, terapkan prinsip berikut:

- Ukur sebelum dan sesudah dengan beban yang sama.
- Ubah satu variabel dalam satu waktu jika memungkinkan.
- Pahami arti metrik; load tinggi bisa berarti I/O, bukan CPU.
- Jangan menyalin sysctl tanpa memahami efeknya.
- Catat perubahan dan siapkan cara rollback.
- Perbaiki aplikasi yang boros sebelum menambah sumber daya.

> [!TIP]
> Simpan profil tuned awal dan salinan parameter sysctl sebelum mengubah. Jika hasil pengukuran tidak membaik, kembalikan seperti semula dan catat sebagai temuan.

## Ringkasan

`tuned` memberi titik awal berupa profil, `ulimit` dan `prlimit` mengatur batas proses, `lsof` membantu menemukan pemakai file, dan `sysctl.d` menyimpan parameter kernel secara permanen. Semua perubahan harus dibandingkan dengan baseline dan dicatat.

Pelajaran terkait: [Load, Resource, dan Prioritas](/system-administration/100-load-dan-priority), [Mengukur Performa Sebelum dan Sesudah](/system-administration/102-mengukur-performa), dan [Lab 21: Tuning dengan Baseline Terukur](/system-administration/104-lab-21-tuning-terukur).
