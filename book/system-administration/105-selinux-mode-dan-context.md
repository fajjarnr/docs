# Mode dan Context SELinux

SELinux adalah lapisan kontrol akses wajib yang aktif secara default di RHEL 9. Administrator yang baru pindah dari distribusi lain sering melihatnya sebagai penghalang: layanan berjalan, tetapi ditolak saat mengakses file atau port. Pelajaran ini membahas mode SELinux dan cara membaca serta memperbaiki context, tanpa langsung mematikan proteksinya.

## DAC dan MAC: dua lapis kontrol akses

Kontrol akses discretionary atau DAC adalah model izin file biasa: pemilik, grup, dan bit `rwx`. Jika user punya izin baca, ia bisa membaca file. Root melewati hampir semua pemeriksaan DAC.

Kontrol akses mandatory atau MAC menambah lapisan kedua. Setiap proses berjalan dengan label keamanan, dan setiap file, direktori, socket, serta port memiliki label. Kebijakan SELinux menentukan label mana yang boleh berinteraksi. Proses `httpd_t` tidak boleh membaca file bertipe `user_home_t` walaupun DAC mengizinkan.

Urutan keputusan kurang lebih seperti ini:

```mermaid
flowchart TD
    A[Proses meminta akses] --> B{DAC mengizinkan}
    B -- Tidak --> X[Ditolak DAC]
    B -- Ya --> C{Mode SELinux}
    C -- Disabled --> Y[Lanjut tanpa cek MAC]
    C -- Permissive --> L[Catat AVC lalu lanjut]
    C -- Enforcing --> D{Type sumber dan target diizinkan}
    D -- Ya --> Z[Akses diberikan]
    D -- Tidak --> V[Ditolak dan AVC dibuat]
```

Karena itu, masalah SELinux paling sering bukan izin file, melainkan context yang salah. `chmod 777` tidak menyelesaikan masalah itu dan justru menambah risiko.

> [!CAUTION]
> Jangan menggunakan `chmod 777` untuk mengatasi penolakan SELinux. Izin Unix yang longgar tidak mengubah type context, dan membuka file ke semua user justru memperbesar risiko keamanan.

## Tiga mode SELinux

- `enforcing`: kebijakan ditegakkan dan akses yang melanggar ditolak.
- `permissive`: pelanggaran hanya dicatat ke log audit, akses tetap berjalan.
- `disabled`: SELinux tidak dimuat sejak awal.

Periksa status runtime:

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

`sestatus` memperlihatkan mode aktif, mode di konfigurasi, dan policy yang dimuat. Jika keduanya berbeda, ingat bahwa perubahan di file konfigurasi baru berlaku setelah reboot.

Berpindah antara enforcing dan permissive tanpa reboot:

```bash
sudo setenforce 0
sudo setenforce 1
```

> [!WARNING]
> Gunakan `setenforce 0` hanya untuk diagnosis jangka pendek. Dalam mode permissive, penolakan tetap dicatat tetapi akses berjalan; jangan biarkan server dalam keadaan ini lebih lama dari yang diperlukan dan kembalikan ke enforcing setelah penyebabnya ditemukan.

`setenforce` tidak dapat mengubah mode menjadi `disabled`. Mode permanen diatur di `/etc/selinux/config`:

```text
SELINUX=enforcing
SELINUXTYPE=targeted
```

Mengubah dari `disabled` ke `enforcing` baru berlaku setelah reboot dan biasanya memerlukan relabel. Jangan menonaktifkan SELinux sebagai solusi cepat. Gunakan permissive sementara hanya untuk diagnosis, lalu kembalikan ke enforcing.

## Membaca context file dan proses

Context SELinux terdiri dari user, role, type, dan level, misalnya `system_u:object_r:httpd_sys_content_t:s0`. Type adalah bagian yang paling sering disentuh administrator. Gunakan opsi `-Z`:

```bash
ls -Z /var/www/html
ps -Zax | grep httpd
ss -Ztlnp
```

Contoh output (nilai dapat berbeda):

```text
$ ls -Z /var/www/html
unconfined_u:object_r:httpd_sys_content_t:s0 index.html
unconfined_u:object_r:httpd_sys_content_t:s0 assets
$ ps -Z -C httpd
LABEL                               PID TTY          TIME CMD
system_u:system_r:httpd_t:s0       1123 ?        00:00:00 httpd
```

Proses juga dapat berpindah domain melalui domain transition. Saat boot, proses `init` berjalan sebagai `init_t`; ketika mengeksekusi `/usr/sbin/httpd` yang bertipe `httpd_exec_t`, kebijakan mengizinkan transisi ke domain `httpd_t`. Dari situ seluruh pekerjaan httpd dinilai dengan aturan untuk `httpd_t`. Karena itu, memeriksa type proses dan type target sekaligus adalah langkah pertama diagnosis.

Context default ditentukan kebijakan, bukan isi file. Saat file dibuat di lokasi yang salah atau dipindahkan dari direktori lain, context-nya ikut terbawa. Akibatnya layanan bisa ditolak membaca file yang Anda salin dari `/tmp`.

Untuk mengembalikan context sesuai kebijakan default:

```bash
sudo restorecon -Rv /var/www/html
sudo restorecon -RFv /srv/www
```

Contoh output (nilai dapat berbeda):

```text
$ sudo restorecon -RFv /var/www/html
Relabeled /var/www/html/hello.html from unconfined_u:object_r:user_tmp_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
```

`restorecon` bekerja berdasarkan aturan pelabelan di kebijakan. Opsi `-R` bersifat rekursif, `-F` memaksa pemeriksaan ulang semua context, dan `-v` menampilkan perubahan. Untuk melihat aturan default sebuah path atau menambah aturan permanen, gunakan `semanage fcontext`:

```bash
sudo semanage fcontext -l | grep webapp
sudo matchpathcon /webapp
```

Hindari `chcon` untuk perbaikan tetap karena labelnya tidak tercatat dalam kebijakan dan mudah tertimpa saat relabel atau pemulihan.

> [!WARNING]
> `chcon` hanya mengubah label sesaat pada inode. Perubahan itu hilang setelah relabel atau `restorecon`. Daftarkan aturan dengan `semanage fcontext -a` lalu terapkan dengan `restorecon`.

## Memeriksa context pada port dan proses layanan

Selain file, context juga melekat pada port. Jika sebuah daemon diizinkan bind ke port tertentu, port tersebut harus memiliki tipe yang cocok. Lihat port berlabel:

```bash
sudo semanage port -l | grep http_port_t
sudo ss -Ztlnp
```

Saat layanan ditolak, bandingkan context proses dengan context file yang diakses:

```bash
ls -Z /var/www/html/index.html
ps -Z -C httpd
sudo ausearch -m avc -ts recent
```

Perbedaan type yang tidak diizinkan kebijakan adalah petunjuk kuat bahwa masalahnya ada di pelabelan, bukan di izin Unix. Pesan AVC di audit log menunjukkan sumber, target, dan kelas akses; cara membacanya dibahas di [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting). Perbaiki labelnya dengan `restorecon` atau aturan `semanage`, jangan menambahkan `chmod` atau menonaktifkan SELinux.

## Ringkasan

- DAC memeriksa izin file; MAC memeriksa label dan kebijakan.
- Periksa mode dan policy dengan `getenforce` dan `sestatus`.
- `setenforce` hanya untuk perpindahan sementara; mode permanen ada di `/etc/selinux/config`.
- Baca context dengan `ls -Z`, `ps -Z`, dan `ss -Z`.
- Kembalikan label dengan `restorecon`, daftarkan aturan dengan `semanage fcontext`, bukan `chmod 777`.
- Kembalikan ke enforcing setelah diagnosis selesai.

Pelajaran terkait: [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting), [Merancang Kebijakan SELinux untuk Layanan](/system-administration/107-kebijakan-selinux-layanan), dan [Guided Exercise 22: Memperbaiki Konteks dan Boolean](/system-administration/108-guided-exercise-22-selinux).
