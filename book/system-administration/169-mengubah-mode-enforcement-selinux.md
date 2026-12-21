# Mengubah Mode Enforcement SELinux

Izin file Unix menjawab pertanyaan "siapa yang boleh membaca atau menulis", tetapi tidak menjawab "untuk apa file itu dipakai". Edisi teks yang seharusnya hanya ditulis oleh satu program tetap bisa dibuka editor lain selama izinnya mengizinkan. SELinux menambahkan lapisan yang menilai tindakan, bukan sekadar identitas pengguna. Pelajaran ini membahas arsitektur singkatnya, tiga mode yang tersedia, dan cara mengubahnya dengan aman.

## Izin Unix tidak cukup

Model user, group, dan world dikenal sebagai Discretionary Access Control (DAC) karena administrator menetapkan izin sesuai kebutuhan. DAC tidak mencegah pengguna yang sah memakai file untuk tujuan yang tidak diinginkan. SElinux menambahkan Mandatory Access Control (MAC): aturan berlaku untuk semua pengguna dan tidak bisa dikecualikan lewat pengaturan opsional.

Contohnya, firewall yang membuka port web memungkinkan klien anonim masuk. Bila ada kerentanan yang berhasil mengambil alih pengguna dan group `apache`, penyerang bisa membaca isi `/var/www/html`, direktori `/tmp` dan `/var/tmp`, serta file lain yang terjangkau. DAC saja tidak menghentikan langkah itu, karena izin memang sudah diberikan.

## Kebijakan targeted dan label

SELinux terdiri dari kebijakan khusus aplikasi yang ditulis pengembangnya. Kebijakan semacam ini disebut targeted karena satu kebijakan mengatur aktivitas satu aplikasi: executable, file konfigurasi, file data, dan port yang dipakainya. Kebijakan memuat label yang sudah ditentukan untuk masing-masing sumber daya.

Aturannya bersifat default-deny. Tindakan yang tidak didefinisikan tidak diizinkan, sehingga aplikasi dengan desain keamanan buruk pun tetap terbatas. Layanan yang memiliki kebijakan berjalan di domain confined; aplikasi tanpa kebijakan berjalan unconfined dan tidak memperoleh perlindungan SELinux. Kebijakan per aplikasi bisa dinonaktifkan sementara saat mengembangkan atau mendebug aturan.

Setiap proses, file, direktori, dan port memiliki label yang disebut context. Label terdiri dari field user, role, type, dan security level. Kebijakan targeted yang aktif secara bawaan di RHEL memakai field type untuk memutuskan akses; nama type biasanya diakhiri `_t`. Contoh yang sering dijumpai:

| Sumber daya | Type context |
| --- | --- |
| Proses Apache | `httpd_t` |
| Konten di `/var/www/html` | `httpd_sys_content_t` |
| File sementara di `/tmp` dan `/var/tmp` | `tmp_t` |
| Port web server | `http_port_t` |
| Proses MariaDB | `mysqld_t` |
| Data MariaDB di `/data/mysql` | `mysqld_db_t` |

Apache diizinkan membaca `httpd_sys_content_t`, tetapi tidak punya aturan untuk memakai file `tmp_t`. MariaDB dapat membaca `mysqld_db_t` miliknya, bukan `httpd_sys_content_t` milik web server. Banyak perintah pemeriksa menyediakan opsi `-Z` untuk context, antara lain `ps`, `ls`, `cp`, dan `mkdir`:

```bash
ps axZ
ps -ZC httpd
ls -Z /var/www
```

```text
LABEL                               PID TTY          TIME CMD
system_u:system_r:httpd_t:s0       1550 ?        00:00:00 httpd
system_u:object_r:httpd_sys_script_exec_t:s0 cgi-bin
system_u:object_r:httpd_sys_content_t:s0 html
```

Alur keputusan akses antara izin DAC, LSM, dan kebijakan SELinux dapat dirangkum seperti ini:

```mermaid
flowchart LR
  Proc["Proses httpd - context httpd_t"]
  Target["Berkas web - context httpd_sys_content_t"]
  DAC{"Izin DAC"}
  LSM["LSM meneruskan keputusan"]
  SELinux["Subsistem SELinux"]
  Rule{"Ada aturan allow untuk type ini?"}
  Allowed["Akses diizinkan"]
  Denied["Akses ditolak dan dicatat sebagai AVC"]
  Proc --> DAC
  Target --> DAC
  DAC -->|"lolos"| LSM
  DAC -->|"gagal"| Denied
  LSM --> SELinux
  SELinux --> Rule
  Rule -->|"cocok"| Allowed
  Rule -->|"tanpa aturan"| Denied
```

## Tiga mode operasi

- `enforcing`: kebijakan ditegakkan; akses yang tidak diizinkan ditolak dan dicatat sebagai AVC. Ini mode default di Red Hat Enterprise Linux.
- `permissive`: kebijakan dimuat dan aktif, tetapi pelanggaran hanya dicatat. Mode ini berguna untuk menguji dan mendebug aplikasi serta aturan.
- `disabled`: SELinux dimatikan; pelanggaran tidak ditolak maupun dicatat. Menonaktifkan SELinux sangat tidak dianjurkan.

Karena aturan diterapkan setelah izin DAC, `chmod 777` tidak menyelesaikan penolakan SELinux. Izin file boleh terbuka, tetapi label proses dan target tetap harus cocok dengan kebijakan.

## Membaca mode yang berlaku

Gunakan `getenforce` untuk mode runtime dan `sestatus` untuk ringkasan lengkap:

```bash
getenforce
sestatus
```

```text
Enforcing
SELinux status:                 enabled
SELinuxfs mount:                /sys/fs/selinux
SELinux root directory:         /etc/selinux
Loaded policy name:             targeted
Current mode:                   enforcing
Mode from config file:          enforcing
Policy MLS status:              enabled
```

`Current mode` adalah keadaan sekarang, sedangkan `Mode from config file` adalah nilai yang dipakai saat boot berikutnya. Keduanya boleh berbeda setelah `setenforce`.

## Perpindahan sementara

`setenforce` menerima kata `Enforcing` atau `Permissive`, juga angka `1` dan `0`:

```bash
setenforce
setenforce 0
getenforce
setenforce Enforcing
getenforce
```

```text
usage:  setenforce [ Enforcing | Permissive | 1 | 0 ]
Permissive
Enforcing
```

Perubahan ini tidak menyentuh konfigurasi dan hilang setelah reboot. `setenforce` juga tidak bisa mengubah mode menjadi `disabled`, dan tidak bisa mengaktifkan SELinux jika sistem berada dalam keadaan disabled.

> [!WARNING]
> Mode permissive membuka akses yang seharusnya ditolak, meskipun pelanggarannya tetap dicatat. Pakai hanya untuk diagnosis dalam waktu terbatas, catat kapan dimulai, dan segera jalankan `sudo setenforce 1` setelah bukti AVC terkumpul. Red Hat menyarankan reboot saat beralih dari permissive ke enforcing agar layanan yang sebelumnya start dalam mode permissive menjadi confined pada boot berikutnya.

## Mode yang dipakai saat boot

Konfigurasi persistente ada di `/etc/selinux/config`:

```text
SELINUX=enforcing
SELINUXTYPE=targeted
```

Nilai `SELINUXTYPE` yang dikenal adalah `targeted`, `minimum`, dan `mls`. Sistem membaca berkas ini saat boot. Ada juga parameter kernel yang dapat menggantikannya: `enforcing=0` boot dalam mode permissive, `enforcing=1` boot dalam mode enforcing, `selinux=0` mematikan SELinux, dan `selinux=1` mengaktifkannya. Argumen kernel mengesampingkan isi konfigurasi.

Sejak RHEL 9, SELinux hanya bisa dinonaktifkan sepenuhnya lewat parameter `selinux=0` saat boot. Menulis `SELINUX=disabled` di `/etc/selinux/config` tidak lagi berarti mati: SELinux tetap berjalan dan melakukan enforcement tanpa memuat kebijakan. Karena aturan menentukan tindakan yang diizinkan, tidak ada kebijakan berarti semua tindakan ditolak. Perilaku ini sengaja dibuat untuk menghalangi upaya menghindari perlindungan SELinux. Jika memang memerlukan SELinux mati total, gunakan `grubby --update-kernel ALL --args selinux=0`; untuk kembali aktif, `grubby --update-kernel ALL --remove-args selinux`.

Bila sistem sebelumnya berada dalam keadaan disabled lalu diubah ke enforcing, siapkan relabel dengan menandai `/.autorelabel` sebelum reboot:

```bash
sudo touch /.autorelabel
sudo reboot
```

Relabel dapat memakan waktu lama pada disk besar. Periksa `sestatus` setelah sistem menyala.

## Menangani penolakan, bukan mematikan SELinux

Ketika layanan ditolak, kumpulkan AVC dengan `sudo ausearch -m avc -ts recent`, lalu perbaiki penyebabnya. Gunakan `restorecon` untuk label file yang salah, `semanage fcontext` untuk direktori nonstandar, `semanage port` untuk port, dan boolean hanya bila fitur memang diperlukan.

> [!CAUTION]
> Jangan menjadikan penonaktifan SELinux sebagai solusi permanen. Mematikan perlindungan seluruh sistem menyembunyikan penyebab yang belum dipahami dan memperbesar dampak bila layanan disusupi.

Rujukan lanjutan: halaman manual `getenforce(8)`, `setenforce(8)`, dan `selinux_config(5)`.

## Checklist

- [ ] Mode aktif diperiksa dengan `getenforce` dan `sestatus`, termasuk `Mode from config file`.
- [ ] Perpindahan sementara memakai `setenforce` dan dicatat waktunya.
- [ ] Kembali ke enforcing setelah diagnosis, dengan reboot bila layanan start saat permissive.
- [ ] Perubahan permanen hanya lewat `/etc/selinux/config`, dengan rencana reboot dan relabel.
- [ ] Penolakan layanan diselesaikan lewat AVC, bukan dengan menonaktifkan SELinux.

Pelajaran terkait: [Guided Exercise: Mode SELinux](/system-administration/170-guided-exercise-mode-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
