# Mengontrol Service Sistem

Setelah mengetahui layanan apa yang berjalan otomatis, administrator perlu bisa menyalakan, menghentikan, dan mengatur status boot sebuah service dengan aman. Pengelolaan manual diperlukan antara lain saat memperbarui perangkat lunak, mengubah berkas konfigurasi, menghapus layanan, atau menangani layanan yang hanya dipakai sesekali. RHEL 9 menyediakan `systemctl` untuk semua operasi itu.

## Operasi dasar pada layanan

`systemctl status` memberi jawaban apakah sebuah layanan berjalan atau berhenti. `start`, `stop`, dan `restart` bersifat langsung pada sistem yang sedang hidup. Bila nama unit ditulis tanpa ekstensi, systemd mencari berkas berakhiran `.service`.

```bash
systemctl status sshd
sudo systemctl start sshd
sudo systemctl stop sshd.service
sudo systemctl restart sshd.service
systemctl is-active sshd
```

Perintah `restart` menghentikan layanan lalu menyalakannya lagi. Proses yang terbentuk mendapat PID baru, jadi PID lama tidak lagi relevan. Sementara itu, `reload` hanya meminta layanan membaca ulang konfigurasi tanpa mengganti PID prosesnya.

```bash
sudo systemctl reload sshd.service
sudo systemctl reload-or-restart sshd.service
systemctl status sshd --no-pager
```

`reload-or-restart` berguna bila Anda tidak yakin suatu layanan mendukung reload. Perintah ini akan melakukan reload bila kemampuannya tersedia, dan melakukan restart bila tidak.

| Perintah | Fungsi |
| --- | --- |
| `systemctl status UNIT` | Menampilkan keterangan rinci keadaan unit. |
| `systemctl stop UNIT` | Menghentikan layanan pada sistem yang berjalan. |
| `systemctl start UNIT` | Menyalakan layanan pada sistem yang berjalan. |
| `systemctl restart UNIT` | Menghentikan lalu menyalakan lagi layanan. |
| `systemctl reload UNIT` | Memuat ulang berkas konfigurasi layanan yang berjalan. |
| `systemctl mask UNIT` | Melarang unit dinyalakan, baik manual maupun saat boot. |
| `systemctl unmask UNIT` | Membuka kembali unit yang sudah di-mask. |
| `systemctl enable UNIT` | Mengatur layanan agar start saat boot; tambahkan `--now` untuk langsung menyalakannya. |
| `systemctl disable UNIT` | Mencegah layanan start saat boot; tambahkan `--now` untuk langsung menghentikannya. |

> [!TIP]
> Gunakan `reload` bila layanan mendukungnya agar koneksi yang sedang berjalan tidak terputus. Periksa definisi unit dengan `systemctl cat <unit>` atau halaman manual untuk memastikan reload tersedia dan aman.

## Dependensi dan aktivasi sesuai permintaan

Sebuah layanan bisa memerlukan layanan lain agar berjalan lebih dulu. Ada pula layanan yang tidak menyala saat boot, melainkan baru aktif ketika ada permintaan. systemd menyalakan unit yang diperlukan dalam kedua kasus itu.

Contohnya adalah sistem cetak CUPS. Menghentikan `cups.service` saja belum mematikan sistem cetak karena unit `cups.path` dan `cups.socket` tetap bisa mengaktifkannya kembali:

```bash
systemctl stop cups.service
```

```text
Warning: Stopping cups, but it can still be activated by:
  cups.path
  cups.socket
```

Untuk benar-benar menghentikan pencetakan, ketiga unit itu harus dihentikan. Men-disable layanan juga menonaktifkan dependensinya. Hubungan antarunit bisa dibaca dari dua arah:

```bash
systemctl list-dependencies sshd.service
systemctl list-dependencies sshd.service --reverse
```

Perintah pertama memperlihatkan hierarki unit yang dibutuhkan `sshd`. Opsi `--reverse` mencantumkan unit yang bergantung pada `sshd`.

## Status boot: enable dan disable

Menyalakan layanan sekarang tidak menjamin ia menyala setelah reboot. Sebaliknya, menghentikan layanan sekarang tidak mencegahnya menyala pada boot berikutnya. `enable` membuat symlink dari berkas unit di `/usr/lib/systemd/system/` ke direktori `/etc/systemd/system/<nama-target>.target.wants/`. `disable` menghapus symlink itu.

```bash
sudo systemctl enable sshd.service
sudo systemctl disable sshd.service
systemctl is-enabled sshd.service
```

Meng-enable tidak langsung menyalakan layanan pada sesi berjalan. Gunakan `enable --now` untuk keduanya. Begitu pula, `disable` tidak menghentikan proses yang sedang berjalan; `disable --now` melakukan keduanya.

```bash
sudo systemctl enable --now chronyd
sudo systemctl disable --now chronyd
```

Layanan yang `disabled` masih boleh dinyalakan manual atau oleh unit lain, hanya saja tidak otomatis saat boot. Periksa kedua keadaan secara terpisah dengan `is-active` dan `is-enabled`.

## Mask dan unmask

Beberapa layanan saling bertentangan, misalnya `postfix` dan `sendmail` sebagai pengelola surel. `mask` mencegah administrator menyalakan layanan yang bertentangan secara tidak sengaja. Perintah ini membuat tautan ke `/dev/null` di direktori konfigurasi, sehingga unit tidak bisa start sama sekali.

```bash
sudo systemctl mask sendmail.service
systemctl list-unit-files --type=service | grep sendmail
sudo systemctl start sendmail.service
```

```text
sendmail.service                            masked
Failed to start sendmail.service: Unit sendmail.service is masked.
```

Buka kembali dengan `unmask`:

```bash
sudo systemctl unmask sendmail
```

> [!WARNING]
> Unit yang di-mask tidak bisa berjalan manual maupun otomatis, termasuk saat diminta sebagai dependensi. Periksa `systemctl list-dependencies <unit> --reverse` sebelum mem-mask, dan cukup gunakan `disable` bila itu memadai.

## Mengubah definisi unit

Konfigurasi administrator untuk unit berada di `/etc/systemd/system/`. Untuk mengubah beberapa direktif saja, `systemctl edit <unit>` membuat drop-in di `/etc/systemd/system/<unit>.d/override.conf`. Untuk unit baru, tulis berkas lengkap di `/etc/systemd/system/<nama>.service` dengan bagian `[Unit]`, `[Service]`, dan `[Install]`.

```bash
sudo systemctl edit chronyd
sudo systemctl daemon-reload
systemctl cat chronyd
sudo systemctl revert chronyd
```

`daemon-reload` wajib setelah berkas unit atau drop-in berubah; tanpa itu, `start` dan `restart` masih memakai definisi lama. `revert` menghapus seluruh override untuk sebuah unit.

```ini
[Service]
Environment="LAB_MODE=1"
```

> [!WARNING]
> Jangan mengedit berkas di `/usr/lib/systemd/system/` karena akan tertimpa pembaruan paket. Gunakan drop-in atau salin unit ke `/etc/systemd/system/`.

## Ringkasan operasi

- `start`, `stop`, `restart`, dan `reload` mengubah keadaan sistem sekarang; `enable` dan `disable` mengubah keadaan saat boot.
- `reload-or-restart` memilih reload bila didukung dan restart bila tidak.
- `enable --now` dan `disable --now` menggabungkan kedua operasi.
- Dependensi bisa mengaktifkan kembali unit yang baru saja dihentikan.
- `mask` melarang unit sepenuhnya; `unmask` membukanya kembali.
- `daemon-reload` wajib setelah perubahan berkas unit atau drop-in.

## Checklist

- [ ] Anda dapat membedakan `is-active` dan `is-enabled`.
- [ ] Anda dapat menjelaskan beda PID setelah `restart` dan `reload` serta memakai `reload-or-restart`.
- [ ] Anda dapat membaca dependensi dengan `list-dependencies` dan opsi `--reverse`.
- [ ] Anda dapat menyalakan layanan sekaligus mengaktifkannya saat boot dengan `enable --now`.
- [ ] Anda memahami bahwa `disabled` masih bisa dinyalakan manual, sedangkan `masked` tidak.
- [ ] Anda dapat membuat drop-in dengan `systemctl edit` dan menjalankan `daemon-reload`.

## Referensi

Man page `systemd`(1), `systemd.unit`(5), `systemd.service`(5), `systemd.socket`(5), dan `systemctl`(1).

Pelajaran terkait: [Guided Exercise: Mengontrol Service](/system-administration/071-guided-exercise-mengontrol-service), [Lab: Mengontrol Service dan Daemon](/system-administration/072-lab-mengontrol-service-dan-daemon), dan [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis).
