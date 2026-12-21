# Mengontrol Context File SELinux

Penolakan SELinux paling sering berawal dari label yang tidak cocok, bukan dari aturan kebijakan yang salah. Label bisa berubah saat file dibuat di lokasi baru, disalin, atau dipindahkan. Pelajaran ini membedah asal label awal, cara membacanya, dan cara memperbaikinya secara permanen, termasuk label port.

## Dari mana label awal berasal

SELinux menyimpan aturan pelabelan file dalam database di `/etc/selinux/targeted/contexts/files/`. File baru mendapat label default jika namanya cocok dengan aturan yang ada. Jika tidak ada aturan yang cocok, file mewarisi label direktori induk. Dengan pewarisan ini, setiap file selalu memiliki label sejak dibuat, walaupun belum ada aturan khusus untuknya.

Masalah muncul ketika file dibuat di lokasi yang tidak lazim. Label yang diwariskan bisa benar untuk direktori induk, tetapi keliru untuk tujuan pemakaian file itu. Di lokasi standar yang sudah punya aturan, label baru biasanya langsung tepat.

## Menyalin versus memindahkan

Menyalin file selalu membuat inode baru. Atribut inode, termasuk context SELinux, harus ditetapkan ulang dari aturan lokasi tujuan atau dari direktori induk bila tidak ada aturan. Memindahkan file dalam satu filesystem biasanya tidak membuat inode baru; yang berpindah hanya nama file, sehingga label lama ikut bersama inode.

Perbedaan ini terlihat jelas pada contoh berikut. Dua file dibuat di `/tmp` sehingga berlabel `user_tmp_t`, lalu satu dipindahkan dan satu disalin ke `/var/www/html`:

```bash
touch /tmp/file1 /tmp/file2
ls -Z /tmp/file*
ls -Zd /var/www/html/
mv /tmp/file1 /var/www/html/
cp /tmp/file2 /var/www/html/
ls -Z /var/www/html/file*
```

```text
unconfined_u:object_r:user_tmp_t:s0 /tmp/file1
unconfined_u:object_r:user_tmp_t:s0 /tmp/file2
system_u:object_r:httpd_sys_content_t:s0 /var/www/html/
unconfined_u:object_r:user_tmp_t:s0 /var/www/html/file1
unconfined_u:object_r:httpd_sys_content_t:s0 /var/www/html/file2
```

File hasil `mv` mempertahankan label asalnya, sedangkan file hasil `cp` mengikuti label direktori tujuan. `ls -Zd` dipakai untuk melihat context direktori itu sendiri, bukan isinya.

Ada kalanya label lama justru ingin dipertahankan saat menyalin. `cp -p` mempertahankan sebanyak mungkin atribut file, sedangkan `cp --preserve=context` hanya mempertahankan context SELinux. Untuk `mv`, context baru bisa ditetapkan langsung dengan opsi `-Z`. Setelah menyalin atau memindahkan, periksa labelnya dan perbaiki bila perlu.

Field pada label juga perlu dikenal. `unconfined_u` adalah user SELinux, `object_r` adalah role, dan `s0` itu tingkat sensitivitas terendah. Konfigurasi lanjutan memakai field-field ini, tetapi kebijakan targeted sehari-hari berfokus pada type.

Susunan context pada sebuah berkas terdiri dari beberapa field yang dapat dibaca satu per satu:

```mermaid
flowchart LR
  C["Context berkas /var/www/html/file2"]
  U["SELinux user - unconfined_u"]
  R["Role - object_r"]
  T["Type - httpd_sys_content_t"]
  L["Level - s0"]
  F["Nama berkas - /var/www/html/file2"]
  C --> U
  C --> R
  C --> T
  C --> L
  C --> F
```

## Membaca context

Opsi `-Z` tersedia pada banyak perintah pemeriksa:

```bash
ls -Z /var/www/html
ps -Z -C httpd
sudo ss -Ztlnp | grep -E ':(80|443)\b'
```

```text
unconfined_u:object_r:httpd_sys_content_t:s0 index.html
LABEL                               PID TTY          TIME CMD
system_u:system_r:httpd_t:s0       2310 ?        00:00:00 httpd
LISTEN 0 511 0.0.0.0:80 0.0.0.0:* users:(("httpd",pid=2310,fd=4)) "system_u:system_r:httpd_t:s0"
```

## Dua cara mengubah label

`chcon` mengubah context langsung pada file tanpa berkonsultasi dengan kebijakan sistem. Perintah ini berguna untuk mencoba dan mendebug, tetapi perubahannya bersifat sementara. Nilai yang diubah manual tetap bertahan setelah reboot, namun bisa hilang ketika `restorecon` dijalankan atau ketika sistem melakukan relabel. Saat relabel, semua file di sistem diberi label sesuai default kebijakan.

Cara yang dianjurkan adalah membuat aturan dengan `semanage fcontext`, lalu menerapkannya dengan `restorecon`. Dengan pasangan ini, Anda tidak perlu mengingat nilai label secara manual dan dapat memperbaiki sekumpulan file sekaligus. Perhatikan contoh direktori `/virtual` yang mewarisi `default_t` dari direktori `/`:

```bash
mkdir /virtual
ls -Zd /virtual
chcon -t httpd_sys_content_t /virtual
ls -Zd /virtual
restorecon -v /virtual
ls -Zd /virtual
```

```text
unconfined_u:object_r:default_t:s0 /virtual
unconfined_u:object_r:httpd_sys_content_t:s0 /virtual
Relabeled /virtual from unconfined_u:object_r:httpd_sys_content_t:s0 to unconfined_u:object_r:default_t:s0
unconfined_u:object_r:default_t:s0 /virtual
```

`restorecon` mengembalikan label ke nilai kebijakan. Opsi `-R` bekerja rekursif, `-v` menampilkan perubahan, dan `-F` memaksa pengaturan ulang ke context default.

> [!WARNING]
> Jangan memakai `chcon` sebagai perbaikan permanen karena perubahannya hilang saat relabel. `chmod 777` juga tidak mengubah type context sama sekali.

## Pola jalur dan aturan fcontext

`semanage fcontext` menampilkan dan mengubah aturan yang menentukan context default. Aturan memakai sintaks regular expression extended. Pola yang paling sering muncul adalah `(/.*)?` di akhir nama direktori. Pola ini cocok untuk direktori itu sendiri, sekalipun kosong, dan hampir semua nama file di dalamnya, termasuk subdirektori bertingkat. Karena bentuknya menyerupai wajah bertutup mata dan tangan bengkok, pola ini dijuluki "the pirate".

Contoh aturan berikut memberi context `httpd_sys_script_exec_t` pada `/var/www/cgi-bin` beserta isi dan subdirektorinya, kecuali ada aturan yang lebih spesifik:

```text
/var/www/cgi-bin(/.*)?  all files  system_u:object_r:httpd_sys_script_exec_t:s0
```

Kolom `all files` adalah jenis objek bawaan `semanage` bila tidak ditentukan, dan berlaku untuk semua jenis file. Opsi dasar perintah tercantum di bawah ini:

| Opsi | Fungsi |
| --- | --- |
| `-a`, `--add` | Menambah aturan untuk jenis objek yang ditentukan |
| `-d`, `--delete` | Menghapus aturan tersebut |
| `-l`, `--list` | Menampilkan aturan yang tersedia |

Perintah `restorecon` dan `semanage` berasal dari paket `policycoreutils` dan `policycoreutils-python-utils`.

## Mendaftarkan direktori baru

Sebelum memperbaiki banyak file, pastikan aturan yang tepat sudah ada dengan `semanage fcontext -l`, lalu jalankan `restorecon` secara rekursif pada direktori bersangkutan. Alternatif lain, daftarkan aturan baru terlebih dahulu:

```bash
sudo semanage fcontext -l | grep webapp
sudo semanage fcontext -a -t httpd_sys_content_t "/webapp(/.*)?"
sudo restorecon -RFvv /webapp
sudo semanage fcontext -l -C
```

```text
/webapp(/.*)?                                 all files          system_u:object_r:httpd_sys_content_t:s0
Relabeled /webapp from unconfined_u:object_r:default_t:s0 to system_u:object_r:httpd_sys_content_t:s0
Relabeled /webapp/index.html from unconfined_u:object_r:default_t:s0 to system_u:object_r:httpd_sys_content_t:s0
```

Opsi `-C` menampilkan hanya penyesuaian lokal terhadap kebijakan bawaan. Gunakan `-m` untuk mengubah aturan yang sudah ada dan `-d` untuk menghapusnya. Perlu diingat bahwa `semanage fcontext -a` hanya mendaftarkan aturan; file lama belum berubah sampai `restorecon` dijalankan. Kutip pola `(/.*)?` agar shell tidak menafsirkannya.

## Melabeli port

Port juga memiliki type. Di RHEL 9, TCP `8080` sudah terdaftar sebagai `http_cache_port_t`, sedangkan `http_port_t` mencakup `80`, `81`, `443`, `488`, `8008`, `8009`, `8443`, dan `9000`:

```bash
sudo semanage port -l | grep -w 8080
sudo semanage port -l | grep http_port_t
```

```text
http_cache_port_t              tcp      8080, 8118, 8123, 10001-10010
http_port_t                    tcp      80, 81, 443, 488, 8008, 8009, 8443, 9000
```

Agar httpd dapat memakai `8080`, ubah typenya dengan `-m`:

```bash
sudo semanage port -m -t http_port_t -p tcp 8080
sudo semanage port -l | grep -w 8080
```

Untuk mengembalikan label bawaan, gunakan `-m -t http_cache_port_t`, bukan `-d`. Opsi `-d` menghapus definisi port sehingga port menjadi tidak berlabel. Port yang sama sekali belum terdaftar, misalnya TCP `8088`, ditambahkan dengan `-a`:

```bash
sudo semanage port -l | grep -w 8088
sudo semanage port -a -t http_port_t -p tcp 8088
sudo semanage port -d -t http_port_t -p tcp 8088
```

Bila `grep -w 8088` sudah menampilkan type lain, jangan memakai `-a`; ubah dengan `-m`. Perubahan port tersimpan dan mulai berlaku setelah layanan dijalankan ulang.

Rujukan lanjutan: `chcon(1)`, `restorecon(8)`, `semanage(8)`, dan `semanage-fcontext(8)`.

## Checklist

- [ ] Asal label awal dan beda perilaku `cp` serta `mv` dipahami sebelum memperbaiki file.
- [ ] Context file dan proses dibaca dengan `ls -Z`, `ls -Zd`, `ps -Z`, dan `ss -Ztlnp`.
- [ ] Perbaikan permanen memakai `semanage fcontext -a` lalu `restorecon`, bukan `chcon`.
- [ ] Pola `(/.*)?` dikutip dan aturan lokal dicek dengan `semanage fcontext -l -C`.
- [ ] Port `8080` diubah dengan `-m` bila diperlukan, dan `-a` hanya untuk port yang belum terdaftar.

Pelajaran terkait: [Guided Exercise: Context File SELinux](/system-administration/172-guided-exercise-context-file-selinux), [Menyesuaikan Kebijakan SELinux dengan Boolean](/system-administration/173-menyesuaikan-kebijakan-selinux-dengan-boolean), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
