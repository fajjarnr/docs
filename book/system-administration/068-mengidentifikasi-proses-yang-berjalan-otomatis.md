# Mengidentifikasi Proses yang Berjalan Otomatis

Saat RHEL 9 selesai boot, sudah ada banyak proses berjalan tanpa satu pun perintah Anda ketik: sshd, NetworkManager, firewalld, chronyd, dan layanan lain. Tujuan bab ini adalah mengendalikan dan memantau layanan jaringan serta daemon sistem lewat systemd: mencatat mana yang dinyalakan unit service dan socket, lalu mengelolanya dengan `systemctl`.

## Daemon, service, dan unit

Daemon adalah proses yang menunggu atau berjalan di latar belakang untuk melakukan tugas tertentu. Umumnya daemon mulai otomatis saat boot dan terus berjalan sampai sistem dimatikan atau Anda menghentikannya manual. Sesuai konvensi, nama daemon diakhiri huruf `d`.

Dalam pengertian systemd, service sering berarti satu atau beberapa daemon. Akan tetapi, menyalakan atau menghentikan service kadang hanya mengubah keadaan sistem sekali saja tanpa meninggalkan proses daemon yang berjalan; model seperti ini disebut `oneshot`.

Unit adalah konsep abstrak untuk objek yang diketahui cara pengelolaannya oleh systemd. Unit diwakili oleh file konfigurasi yang disebut unit file. Setiap unit memiliki nama yang menjadi identitas unik dan jenis yang mengelompokkannya dengan unit sejenis. Jenis yang tersedia bisa dilihat dengan `systemctl -t help`.

Jenis yang paling sering dijumpai:

- `.service` mewakili layanan sistem, seperti web server yang diakses terus-menerus.
- `.socket` mewakili socket IPC yang diawasi systemd. Bila klien menghubungi socket, systemd menyalakan daemon dan meneruskan koneksi kepadanya. Dengan cara ini, layanan yang jarang dipakai tidak perlu menyala saat boot dan bisa diaktifkan sesuai kebutuhan.
- `.path` menunda aktivasi layanan sampai terjadi perubahan pada filesystem, misalnya berkas masuk ke direktori spool pada sistem cetak.
- `.target` mengelompokkan unit untuk mencapai suatu keadaan boot.
- `.mount`, `.timer`, dan `.path` berturut-turut mengelola mount point, jadwal, dan pemicu berbasis berkas.

Perintah `systemctl` menerima nama unit lengkap maupun singkat, entri pohon proses, dan deskripsi unit.

## systemd sebagai PID 1

systemd adalah daemon yang mengelola proses startup Linux, termasuk penyalaan dan pengelolaan layanan. Ia mengaktifkan sumber daya sistem, daemon server, dan proses lain, baik saat boot maupun pada sistem yang sudah berjalan. Proses pertama yang dijalankan kernel selalu ber-PID 1.

Beberapa kemampuannya yang langsung terasa:

- Paralelisasi, yaitu menyalakan banyak layanan bersamaan sehingga boot lebih cepat.
- Aktivasi daemon sesuai permintaan tanpa perlu menyediakan service terpisah.
- Pengelolaan dependensi otomatis yang mencegah timeout panjang. Layanan yang bergantung pada jaringan tidak mencoba start sebelum jaringan tersedia.
- Pelacakan kelompok proses terkait memakai Linux control groups.

## Unit yang dimuat dan unit yang terpasang

`systemctl list-units --type=service` menampilkan unit service yang sedang dimuat di memori:

```bash
systemctl -t help
systemctl list-units --type=service
systemctl list-units --type=service --all
systemctl list-units --type=service --state=running
systemctl
```

```text
UNIT                  LOAD    ACTIVE  SUB      DESCRIPTION
atd.service           loaded  active  running  Job spooling tools
auditd.service        loaded  active  running  Security Auditing Service
chronyd.service       loaded  active  running  NTP client/server
crond.service         loaded  active  running  Command Scheduler
dbus.service          loaded  active  running  D-Bus System Message Bus
```

Kolom `UNIT` adalah nama unit, `LOAD` menunjukkan apakah definisi unit berhasil dimuat, `ACTIVE` adalah keadaan aktif tingkat tinggi, `SUB` keadaan tingkat rendah yang bergantung pada jenis unit, dan `DESCRIPTION` memberi keterangan. Secara bawaan hanya unit dengan keadaan `active` yang tampil. Opsi `--all` menampilkan semua unit tanpa memedulikan keadaannya, sedangkan `--state=` menyaring berdasarkan nilai di kolom `LOAD`, `ACTIVE`, atau `SUB`.

`systemd-analyze blame` menunjukkan layanan dengan waktu start terlama. Gunakan untuk memahami urutan boot, bukan untuk mematikan layanan sembarangan.

Perlu dibedakan antara unit yang coba dimuat systemd dan berkas unit yang terpasang di sistem. `list-units` tidak menampilkan layanan yang terpasang tetapi tidak diaktifkan. Untuk melihat semua berkas unit yang terpasang beserta keadaannya, pakai `list-unit-files`:

```bash
systemctl list-unit-files --type=service
systemctl list-unit-files --type=service --state=enabled
```

```text
UNIT FILE                         STATE       VENDOR PRESET
arp-ethers.service                disabled    disabled
atd.service                       enabled     enabled
auditd.service                    enabled     enabled
auth-rpcgss-module.service        static      -
autovt@.service                   alias       -
blk-availability.service          disabled    disabled
```

Nilai `STATE` yang umum adalah `enabled`, `disabled`, `static`, dan `masked`; daftar lengkapnya ada di halaman manual `systemctl`. Kolom `VENDOR PRESET` menunjukkan keadaan bawaan dari vendor.

## Membaca status sebuah unit

`systemctl status <nama>.<jenis>` menampilkan status unit. Bila jenis dihilangkan, perintah mengasumsikan unit service dengan nama tersebut.

```bash
systemctl status sshd.service
systemctl status chronyd --no-pager
systemctl cat sshd
```

```text
● sshd.service - OpenSSH server daemon
     Loaded: loaded (/usr/lib/systemd/system/sshd.service; enabled; vendor preset: enabled)
     Active: active (running) since Mon 2022-03-14 05:38:12 EDT; 25min ago
       Docs: man:sshd(8)
             man:sshd_config(5)
   Main PID: 1114 (sshd)
      Tasks: 1 (limit: 35578)
     Memory: 5.2M
        CPU: 64ms
     CGroup: /system.slice/sshd.service
```

Arti kolom yang muncul pada status:

| Kolom | Keterangan |
| --- | --- |
| `Loaded` | Apakah unit service dimuat ke memori. |
| `Active` | Apakah unit berjalan, dan jika ya sudah berapa lama. |
| `Docs` | Tempat mencari keterangan lebih lanjut tentang layanan. |
| `Main PID` | PID proses utama beserta nama perintahnya. |
| `Status` | Keterangan tambahan tentang layanan. |
| `Process` | Keterangan tentang proses terkait. |
| `CGroup` | Keterangan tentang control group terkait. |

Tidak semua kolom selalu muncul. Kata kunci yang mengikuti `Active` atau `STATE` juga perlu dibaca:

| Kata kunci | Arti |
| --- | --- |
| `loaded` | Berkas konfigurasi unit sudah diproses. |
| `active (running)` | Layanan berjalan dengan proses yang terus hidup. |
| `active (exited)` | Layanan berhasil menyelesaikan konfigurasi sekali jalan. |
| `active (waiting)` | Layanan berjalan tetapi menunggu suatu peristiwa. |
| `inactive` | Layanan tidak berjalan. |
| `enabled` | Layanan akan start saat boot. |
| `disabled` | Layanan tidak diatur untuk start saat boot. |
| `static` | Layanan tidak bisa di-enable, tetapi unit enabled lain bisa menyalakannya. |

Pada RHEL 6 dan lebih awal, pemeriksaan status memakai `service NAME status`. Di RHEL 9, perintah yang dipakai adalah `systemctl status NAME`.

## Memverifikasi keadaan tertentu

```bash
systemctl is-active sshd.service
systemctl is-enabled sshd.service
systemctl is-failed sshd.service
systemctl --failed --type=service
```

`is-active` menjawab `active` atau `inactive`. `is-enabled` menjawab `enabled` atau `disabled`. `is-failed` menjawab `active` bila layanan berjalan normal, `failed` bila terjadi kesalahan saat startup, serta `unknown` atau `inactive` bila unit memang sengaja dihentikan. Untuk mencari semua unit yang gagal, gunakan `systemctl --failed --type=service`.

## Lokasi berkas unit dan target boot

Berkas unit bawaan dari paket RPM berada di `/usr/lib/systemd/system/`. Konfigurasi administrator berada di `/etc/systemd/system/` dan menimpa unit bawaan. Ada pula `/run/systemd/system/` untuk konfigurasi sementara. Jangan mengedit berkas di `/usr/lib` karena akan tertimpa saat paket diperbarui.

Target adalah unit yang mengelompokkan layanan untuk mencapai keadaan tertentu. Target default di server RHEL 9 adalah `multi-user.target`, setara dengan mode teks tanpa grafis. Target grafis bernama `graphical.target`. Unit dengan `WantedBy=multi-user.target` akan dinyalakan saat target itu dicapai.

```bash
systemctl get-default
```

## Dependensi dan urutan start

Unit jarang berdiri sendiri. Direktif `After=` dan `Before=` hanya mengatur urutan. `Requires=` membuat unit gagal bila unit lain gagal, sedangkan `Wants=` hanya mencoba menjalankan tanpa membatalkan unit ini. Hubungan `WantedBy=` menentukan unit mana yang memicu `enable`.

```bash
systemctl list-dependencies sshd
systemctl list-dependencies multi-user.target | head -n 20
systemctl show sshd -p After -p Wants -p WantedBy
```

> [!TIP]
> Satu layanan bisa muncul di beberapa berkas unit sekaligus karena drop-in di `/etc/systemd/system/`. Perintah `systemctl cat <unit>` menampilkan semua fragmen beserta path sumbernya, sehingga Anda tahu definisi mana yang benar-benar berlaku.

> [!NOTE]
> Kegagalan menemukan penyebab layanan menyala otomatis biasanya ada pada symlink di `/etc/systemd/system/multi-user.target.wants/` atau drop-in yang mengubah `WantedBy`. Periksa keduanya sebelum mengubah unit.

## Checklist

- [ ] Anda dapat membedakan daemon, service, dan unit, termasuk perilaku `oneshot` serta unit socket dan path.
- [ ] Anda dapat menyebutkan empat kemampuan systemd sebagai PID 1.
- [ ] Anda dapat membedakan `list-units`, `list-unit-files`, opsi `--all`, dan `--state=`.
- [ ] Anda dapat membaca kolom status unit dan kata kunci `active (exited)`, `active (waiting)`, `static`, dan `masked`.
- [ ] Anda dapat memverifikasi state dengan `is-active`, `is-enabled`, `is-failed`, dan `--failed`.
- [ ] Anda dapat menyebutkan lokasi berkas unit dan memeriksa dependensi dengan `list-dependencies` serta `show`.

## Referensi

Man page `systemd`(1), `systemd.unit`(5), `systemd.service`(5), `systemd.socket`(5), dan `systemctl`(1).

Pelajaran terkait: [Guided Exercise: Proses Otomatis](/system-administration/069-guided-exercise-proses-otomatis) dan [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem).
