# Mengelola Password User

Password tidak pernah disimpan dalam bentuk yang bisa dipakai untuk login. Yang tersimpan adalah hash hasil perhitungan yang melibatkan password dan data acak, di dalam file yang hanya dapat dibaca root. Pelajaran ini membahas format `/etc/shadow`, cara kerja verifikasi, pengaturan umur password dan akun, kebijakan default untuk user baru, serta pembatasan akses tanpa menghapus akun.

## Mengapa hash pindah ke /etc/shadow

Dulu password terenkripsi disimpan di `/etc/passwd` yang dapat dibaca semua user. Selama serangan kamus belum umum, itu dianggap cukup. Setelah penyerang mulai mencoba hasil enkripsi kata-kata kamus secara massal, hash dipindahkan ke `/etc/shadow`, yang hanya bisa dibaca root.

Setiap user memiliki satu entri di `/etc/shadow` dengan sembilan kolom yang dipisahkan titik dua:

```console
[root@host ~]# grep wulan /etc/shadow
wulan:$6$CSsXsd3rwghsdfarf:17933:0:99999:7:2:18113:
```

Arti kolomnya, dari kiri ke kanan:

- `wulan`: nama akun.
- `$6$CSsXsd3rwghsdfarf`: password yang sudah di-hash.
- `17933`: hari sejak epoch `1970-01-01` UTC ketika password terakhir diganti.
- `0`: jumlah hari minimum sebelum password boleh diganti lagi.
- `99999`: jumlah hari maksimum sebelum password kedaluwarsa; kolom kosong berarti tidak pernah.
- `7`: jumlah hari peringatan sebelum password kedaluwarsa; kolom kosong berarti tidak ada peringatan.
- `2`: jumlah hari tanpa aktivitas sejak password kedaluwarsa sebelum akun terkunci otomatis.
- `18113`: hari ketika akun kedaluwarsa, dihitung sejak epoch; kolom kosong berarti tidak pernah.
- Kolom terakhir biasanya kosong dan disiapkan untuk keperluan mendatang.

## Format hash dan verifikasi login

Kolom hash memuat tiga bagian yang dipisahkan tanda `$`: algoritma, salt, dan hasil hash.

```text
$6$CSsXcYG1L/4ZfHr/$2W6evvJahUfzfHpc9X.45Jc6H30E
```

Angka `6` berarti SHA-512, default RHEL 9; `1` berarti MD5; `5` berarti SHA-256. Bagian `CSsXcYG1L/4ZfHr/` adalah salt yang dipilih secara acak, dan bagian terakhir adalah hash dari gabungan salt dengan password asli. Salt membuat dua akun dengan password sama tetap menghasilkan hash berbeda, sehingga daftar hash yang sudah dihitung sebelumnya menjadi tidak berguna. Penyerang yang berhasil menyalin `/etc/shadow` tetap harus menekan password satu per satu dengan brute force, yang jauh lebih lambat.

Saat user mengetik password, sistem mencari entrinya, menggabungkan salt dengan teks yang diketik, lalu menghashing gabungan itu memakai algoritma yang tercantum. Bila hasilnya sama dengan hash yang tersimpan, login diterima. Dengan cara ini sistem dapat memeriksa kebenaran password tanpa pernah menyimpan password itu dalam bentuk yang bisa dipakai ulang.

## Membaca status password

```bash
sudo passwd -S wulan
sudo chage -l wulan
```

Contoh output (nilai dapat berbeda):

```text
wulan PS 2026-12-21 0 99999 7 -1 (Password set, SHA512 crypt.)
Last password change                                    : Dec 21, 2026
Password expires                                        : never
Password inactive                                       : never
Account expires                                         : never
Minimum number of days between password change          : 0
Maximum number of days between password change          : 99999
Number of days of warning before password expires       : 7
```

Status `PS` berarti password aktif, `LK` berarti terkunci, dan `NP` berarti tanpa password. File ini hanya dapat dibaca root, jadi jangan menyalin atau menampilkan hash ke tempat yang tidak aman.

## Mengatur dan mengganti password

User biasa menjalankan `passwd` tanpa argumen dan harus memasukkan password lama. Root atau sudo dapat mengganti password user lain dengan `sudo passwd <user>` tanpa mengetahui password lama. Root juga boleh menetapkan password yang pendek; peringatan `BAD PASSWORD` tetap muncul, tetapi pengetikan ulang membuat perubahan berhasil. User biasa tidak boleh memakai kata kamus, nama akunnya, atau password sebelumnya.

```bash
sudo passwd wulan
sudo passwd -e wulan
sudo passwd -l wulan
sudo passwd -u wulan
sudo passwd -d wulan
sudo passwd -S wulan
```

Opsi `-e` memaksa ganti password pada login berikutnya, `-l` mengunci password, `-u` membuka kunci, dan `-d` menghapus password sehingga akun tidak memerlukan autentikasi password.

> [!WARNING]
> `passwd -l` mengunci autentikasi password, tetapi tidak memblokir login dengan kunci SSH. Untuk menolak semua login, gunakan `chage -E 0`. Opsi `passwd -d` hanya boleh dipakai pada akun yang memang harus tanpa password, misalnya konsol lab terisolasi.

## Mengatur umur password dengan chage

Nama `chage` berasal dari *change age*, jangan tertukar dengan kata *change*. Opsi yang dipakai:

| Opsi | Fungsi |
| --- | --- |
| `-m` | Minimum hari sebelum password boleh diganti lagi. |
| `-M` | Maksimum hari password berlaku. |
| `-W` | Hari peringatan sebelum kedaluwarsa. |
| `-I` | Hari tanpa aktivitas setelah kedaluwarsa sebelum akun dinonaktifkan. |
| `-E` | Tanggal kedaluwarsa akun, format `YYYY-MM-DD` atau jumlah hari sejak 1 Januari 1970. |
| `-d` | Tanggal perubahan password terakhir; nilai `0` memaksa penggantian saat login. |
| `-l` | Menampilkan kebijakan yang berlaku. |

Hubungan antaropsi itu terlihat lebih jelas sebagai linimasa:

```mermaid
flowchart LR
  A["Tanggal ubah terakhir -d"] --> B["Minimum -m: boleh ganti lagi"]
  B --> C["Masa peringatan -W"]
  C --> D["Kedaluwarsa password -M"]
  D --> E["Masa tidak aktif -I"]
  E --> F["Akun terkunci"]
```

```bash
sudo chage -m 0 -M 90 -W 7 -I 14 wulan
sudo chage -E 2027-12-31 wulan
sudo chage -d 0 wulan
sudo chage -l wulan
```

Tanggal di masa depan bisa dihitung dengan `date`, bukan dihafal manual. Opsi `-u` melaporkan waktu UTC.

```console
[root@host ~]# date +%F
2026-03-10
[root@host ~]# date -d "+30 days" +%F
2026-04-09
[root@host ~]# chage -E $(date -d "+30 days" +%F) wulan
[root@host ~]# chage -l wulan | grep "Account expires"
Account expires                    : Apr 09, 2026
```

Bila aktivitas mencurigakan terlihat di `/var/log/secure`, misalnya akun mencoba `sudo` pada file milik user lain, `chage -d 0` membuat pemilik akun diminta password baru pada login berikutnya. Nilai `-1` pada `-E` mencabut tanggal kedaluwarsa.

## Kebijakan default untuk user baru

`/etc/login.defs` menyimpan `PASS_MAX_DAYS`, `PASS_MIN_DAYS`, `PASS_WARN_AGE`, dan `ENCRYPT_METHOD`. `/etc/default/useradd` juga menyimpan nilai awal, termasuk `INACTIVE` dan `EXPIRE`, yang diterapkan otomatis oleh `useradd`.

```bash
grep -E '^(PASS_|ENCRYPT_METHOD)' /etc/login.defs
sudo grep -E '^(INACTIVE|EXPIRE)' /etc/default/useradd
```

Perubahan pada kedua file itu hanya memengaruhi akun yang dibuat setelah perubahan disimpan. Akun lama tetap mengikuti kebijakan saat akunnya dibuat, jadi harus disesuaikan satu per satu dengan `chage`.

Kebijakan kompleksitas password dan penguncian setelah beberapa kali gagal diatur oleh PAM. Di RHEL 9, konfigurasi PAM dikelola dengan `authselect`; jangan menyunting file di `/etc/pam.d/` secara manual. Bila faillock diaktifkan, periksa status akun dengan `sudo faillock --user wulan`.

## Membatasi akses tanpa menghapus akun

`usermod -L` mengunci akun sehingga autentikasi password gagal. `usermod -U` membuka kunci lagi. Keduanya berguna untuk akun karyawan yang keluar perusahaan, karena file dan kepemilikan tetap terjaga.

```console
[root@host ~]# usermod -L wulan
[dimas@host ~]$ su - wulan
Password: kata-sandi-wulan
su: Authentication failure
[root@host ~]# usermod -U wulan
```

Penguncian dan kedaluwarsa bisa digabung dalam satu perintah. Tanggalnya memakai jumlah hari sejak `1970-01-01` atau format `YYYY-MM-DD`.

```bash
sudo usermod -L -e 2027-08-14 wulan
```

Ada kalanya akun perlu tetap ada untuk menyimpan data tetapi tidak boleh dipakai untuk login interaktif. Untuk itu, shell-nya diganti ke `/sbin/nologin`, misalnya pada akun yang hanya dipakai server mail untuk menyimpan dan mengambil surat.

```console
[root@host ~]# usermod -s /sbin/nologin mailapp
[root@host ~]# su - mailapp
This account is currently not available.
```

Perlu diingat, `/sbin/nologin` hanya mencegah pemakaian shell interaktif. User masih bisa autentikasi lewat aplikasi web, program transfer file, atau pembaca surat bila aplikasi itu memakai password akun tersebut.

## Referensi

Man page `chage`(1), `usermod`(8), `shadow`(5), `crypt`(3), dan `login.defs`(5).

## Checklist

- [ ] Membaca status password dengan `passwd -S` dan masa berlaku dengan `chage -l`.
- [ ] Mengganti password user lain dengan `sudo passwd <user>`.
- [ ] Memaksa penggantian password dengan `passwd -e` atau `chage -d 0`.
- [ ] Mengatur `-M`, `-m`, `-W`, dan `-E` sesuai kebijakan akun.
- [ ] Membedakan kunci password (`passwd -l`) dari akun kedaluwarsa (`chage -E 0`).

Pelajaran terkait: [Memperoleh Akses Superuser](/system-administration/040-memperoleh-akses-superuser), [Mengelola Akun User Lokal](/system-administration/042-mengelola-akun-user-lokal), dan [Guided Exercise: Mengelola Password User](/system-administration/047-guided-exercise-mengelola-password-user).
