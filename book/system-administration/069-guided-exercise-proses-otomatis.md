# Guided Exercise: Proses Otomatis

Dalam latihan ini Anda berperan sebagai administrator yang baru masuk ke server dan ingin tahu layanan apa saja yang berjalan otomatis. Seluruh langkah bersifat membaca konfigurasi: tidak ada unit yang dinyalakan, dimatikan, atau diubah. Anda memerlukan `workstation` dengan akses `sudo` dan koneksi ke `servera`.

## Tujuan dan persiapan

Setelah latihan, Anda dapat mencantumkan berkas unit service yang terpasang, membedakan layanan yang aktif dari yang diaktifkan saat boot, dan melacak unit plus dependensinya lewat `systemctl status`, `show`, serta `journalctl`.

```bash
lab start services-identify
ssh student@servera
```

Siapkan dua shell bila memungkinkan, satu untuk menjalankan perintah dan satu lagi untuk membaca halaman manual. Catat identitas host, target boot, dan keadaan sistem:

```bash
hostnamectl --static
systemctl get-default
systemctl is-system-running
```

```text
servera.lab.example.com
multi-user.target
running
```

## Langkah 1: Unit service yang dimuat

Mintalah daftar unit service yang sedang dimuat, lalu tekan `q` untuk keluar dari halaman penampil:

```bash
systemctl list-units --type=service
```

```text
  UNIT                   LOAD    ACTIVE  SUB      DESCRIPTION
  atd.service            loaded  active  running  Deferred execution scheduler
  auditd.service         loaded  active  running  Security Auditing Service
  chronyd.service        loaded  active  running  NTP client/server
  crond.service          loaded  active  running  Command Scheduler
  dbus-broker.service    loaded  active  running  D-Bus System Message Bus
```

Kolom `LOAD`, `ACTIVE`, dan `SUB` berturut-turut mencerminkan keberhasilan pemuatan definisi, keadaan aktif tingkat tinggi, dan keadaan spesifik sesuai jenis unit.

## Langkah 2: Unit socket, aktif maupun tidak

Tampilkan semua unit socket dengan opsi `--all`:

```bash
systemctl list-units --type=socket --all
```

```text
  UNIT                   LOAD    ACTIVE  SUB        DESCRIPTION
  dbus.socket            loaded  active  running    D-Bus System Message Bus Socket
  dm-event.socket        loaded  active  listening  Device-mapper event daemon FIFOs
  lvm2-lvmpolld.socket   loaded  active  listening  LVM2 poll daemon socket

  LOAD   = Reflects whether the unit definition was properly loaded.
  ACTIVE = The high-level unit activation state, i.e. generalization of SUB.
  SUB    = The low-level unit activation state, values depend on unit type.

13 loaded units listed.
To show all installed unit files use 'systemctl list-unit-files'.
```

Socket dengan `SUB` bernilai `listening` menunggu koneksi. Saat ada klien yang menghubungi, systemd menyalakan daemon yang bersangkutan. Untuk melihat berkas unit yang terpasang, bukan yang sedang dimuat, gunakan `list-unit-files` seperti pada langkah lima.

## Langkah 3: Status chronyd dan PID-nya

`chronyd` adalah klien Network Time Protocol. Periksa statusnya dan catat `Main PID`:

```bash
systemctl status chronyd
```

```text
● chronyd.service - NTP client/server
     Loaded: loaded (/usr/lib/systemd/system/chronyd.service; enabled; vendor preset: enabled)
     Active: active (running) since Mon 2022-03-14 05:38:15 EDT; 1h 16min ago
       Docs: man:chronyd(8)
             man:chrony.conf(5)
     Process: 728 ExecStart=/usr/sbin/chronyd $OPTIONS (code=exited, status=0/SUCCESS)
    Main PID: 747 (chronyd)
      Tasks: 1 (limit: 10800)
     Memory: 3.7M
        CPU: 37ms
```

Tekan `q` untuk keluar. Pastikan daemon benar-benar berjalan dengan memeriksa PID yang tercatat:

```bash
ps -p 747
```

```text
  PID TTY          TIME CMD
  747 ?        00:00:00 chronyd
```

Tanda `?` pada kolom `TTY` wajar untuk daemon karena proses itu tidak memiliki terminal pengendali.

Lihat definisi unit, path asalnya, dan kemungkinan override:

```bash
systemctl cat chronyd
systemctl show chronyd -p FragmentPath -p DropInPaths -p MainPID -p User
```

Unit bawaan berada di `/usr/lib/systemd/system/`. Bila `DropInPaths` menunjuk ke `/etc/systemd/system/`, berarti administrator pernah menambahkan fragmen override.

Lanjutkan dengan log boot saat ini dan dependensinya:

```bash
sudo journalctl -u chronyd -b -n 10 --no-pager
systemctl list-dependencies chronyd
systemctl show chronyd -p After -p Wants -p WantedBy
```

Anda akan melihat unit yang harus aktif lebih dulu, misalnya `time-sync.target`, serta target yang memicu layanan saat boot.

## Langkah 4: Keadaan sshd

`sshd` menyediakan komunikasi terenkripsi antarsistem. Periksa dua keadaannya secara ringkas, lalu lihat status lengkapnya:

```bash
systemctl is-enabled sshd
systemctl is-active sshd
systemctl status sshd
```

```text
enabled
active

● sshd.service - OpenSSH server daemon
     Loaded: loaded (/usr/lib/systemd/system/sshd.service; enabled; vendor preset: enabled)
     Active: active (running) since Mon 2022-03-14 05:38:16 EDT; 1h 19min ago
       Docs: man:sshd(8)
             man:sshd_config(5)
    Main PID: 784 (sshd)
```

`enabled` berarti layanan akan start saat boot, sedangkan `active` berarti ia berjalan sekarang. Keduanya tidak selalu sama untuk setiap layanan. Tekan `q` setelah selesai membaca status.

## Langkah 5: Daftar semua berkas unit service

Tampilkan keadaan `enabled`, `disabled`, `static`, dan `alias` dari berkas unit yang terpasang:

```bash
systemctl list-unit-files --type=service
```

```text
  UNIT FILE                        STATE           VENDOR PRESET
  arp-ethers.service               disabled        disabled
  atd.service                      enabled         enabled
  auditd.service                   enabled         enabled
  auth-rpcgss-module.service       static          -
  autovt@.service                  alias           -
  blk-availability.service         disabled        disabled
  bluetooth.service                enabled         enabled
  chrony-wait.service              disabled        disabled
  chronyd.service                  enabled         enabled
```

Bandingkan dengan daftar unit service aktif dari langkah satu. Tekan `q` untuk keluar. Untuk daftar layanan yang akan menyala saat boot saja, jalankan `systemctl list-unit-files --type=service --state=enabled`.

## Kriteria verifikasi

- Target boot default tercatat, umumnya `multi-user.target`.
- Daftar service `enabled` memuat minimal `sshd` dan `NetworkManager`.
- Daftar socket menampilkan unit dengan `SUB` bernilai `listening`.
- Anda dapat menyebutkan `FragmentPath` milik `chronyd`, `Main PID`-nya, dan satu dependensinya.
- `systemctl is-active` dan `is-enabled` untuk layanan yang dipilih tercatat apa adanya.
- Log journal menampilkan baris start unit pada boot saat ini.

## Pembersihan dan pemulihan

Latihan ini hanya membaca konfigurasi, jadi tidak ada perubahan yang perlu dibatalkan. Pastikan tidak ada perintah `systemctl start`, `stop`, atau `disable` yang Anda jalankan terhadap layanan sistem. Untuk mengulang dengan layanan lain, gunakan `rsyslog` atau `firewalld`.

Keluar dari `servera`, lalu di `workstation` jalankan:

```bash
exit
lab finish services-identify
```

`lab finish` membersihkan sumber daya latihan agar tidak mengganggu latihan berikutnya.

> [!TIP]
> Simpan keluaran `systemctl cat` dan `systemctl show` untuk layanan yang sering Anda kelola. Saat layanan bermasalah, catatan awal ini mempercepat perbandingan dengan keadaan sekarang.

Pelajaran terkait: [Mengidentifikasi Proses yang Berjalan Otomatis](/system-administration/068-mengidentifikasi-proses-yang-berjalan-otomatis) dan [Mengontrol Service Sistem](/system-administration/070-mengontrol-service-sistem).
