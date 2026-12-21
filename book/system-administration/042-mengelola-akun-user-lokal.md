# Mengelola Akun User Lokal

Membuat akun bukan sekadar menambah baris di `/etc/passwd`. Perintah resmi sekaligus menyiapkan home directory, grup privat, entri shadow, dan nilai default dari konfigurasi sistem. Pelajaran ini membahas `useradd`, `usermod`, dan `userdel`, termasuk rentang UID dan jebakan penghapusan yang sering menimbulkan kepemilikan file yang salah. Pengaturan password dibahas terpisah di [Mengelola Password User](/system-administration/046-mengelola-password-user).

## Apa yang terjadi saat useradd dijalankan

`useradd <nama>` membuat entri di `/etc/passwd` dan `/etc/shadow`, menyiapkan home directory, serta membentuk grup privat bernama sama dengan user. Akun yang baru dibuat belum memiliki password yang valid, sehingga belum bisa login sampai passwordnya diatur.

Nilai awal diambil dari `/etc/login.defs` dan `/etc/default/useradd`. `/etc/login.defs` mengatur rentang UID yang sah dan aturan umur password, dan perubahan di sana hanya memengaruhi akun baru. Di RHEL 9, `useradd` memilih UID kosong pertama yang lebih besar atau sama dengan 1000, kecuali Anda menentukan UID sendiri dengan `-u`. Opsi `-m` memastikan home directory dibuat dan isi `/etc/skel` disalin ke dalamnya.

```bash
sudo useradd -m -s /bin/bash -c "Nadia Utami" -G pengembang nadia
getent passwd nadia
id nadia
ls -la /home/nadia
```

Contoh output (nilai dapat berbeda):

```text
nadia:x:1001:1001:Nadia Utami:/home/nadia:/bin/bash
uid=1001(nadia) gid=1001(nadia) groups=1001(nadia),1002(pengembang)
```

Opsi yang sering dipakai:

| Opsi | Fungsi |
| --- | --- |
| `-u UID` | Menentukan UID secara eksplisit. |
| `-g grup` | Menentukan grup primer. |
| `-G grup,...` | Menambahkan grup tambahan. |
| `-d path` | Menentukan lokasi home directory. |
| `-m` | Membuat home directory dan menyalin `/etc/skel`. |
| `-s shell` | Menentukan shell login. |
| `-c teks` | Mengisi kolom komentar, biasanya nama lengkap. |
| `-r` | Membuat akun sistem dengan UID rendah dan tanpa home. |

Jalankan `useradd --help` untuk melihat opsi lengkap. Opsi yang sama umumnya berlaku pula pada `usermod`.

## Mengubah akun dengan usermod

`usermod` mengubah atribut akun yang sudah ada. Opsi yang paling sering dipakai:

| Opsi | Fungsi |
| --- | --- |
| `-a, --append` | Dipakai bersama `-G` untuk menambah grup tambahan, bukan mengganti seluruh daftar. |
| `-c, --comment COMMENT` | Mengisi kolom komentar. |
| `-d, --home HOME_DIR` | Menentukan home directory baru. |
| `-g, --gid GROUP` | Mengganti grup primer. |
| `-G, --groups GROUPS` | Menetapkan daftar grup tambahan yang dipisahkan koma. |
| `-L, --lock` | Mengunci akun. |
| `-m, --move-home` | Memindahkan isi home lama ke lokasi baru, harus dipasangkan dengan `-d`. |
| `-s, --shell SHELL` | Mengganti shell login. |
| `-U, --unlock` | Membuka kunci akun. |

Perhatikan `-aG`. Tanpa `-a`, opsi `-G` mengganti seluruh keanggotaan tambahan, sehingga grup lama hilang.

```bash
sudo usermod -aG wheel nadia
sudo usermod -c "Nadia Utami (Ops)" nadia
sudo usermod -s /sbin/nologin nadia
sudo usermod -d /home/nadia-baru -m nadia
sudo usermod -l nadia-ops nadia
```

Opsi `-d` bersama `-m` memindahkan isi direktori lama, bukan hanya mengubah catatan di `/etc/passwd`. Opsi `-l` mengganti nama login tetapi tidak mengganti nama home directory. Perubahan grup baru dibaca saat login berikutnya, bukan pada terminal yang sedang terbuka. Penguncian dengan `-L` dan pembukaan dengan `-U` mirip dengan `passwd -l` dan `passwd -u`, tetapi bekerja pada level akun.

## Menghapus akun dan risiko UID yang dipakai ulang

`userdel nadia` mencabut entri akun tetapi membiarkan home directory dan mail spool tetap ada. `userdel -r nadia` menghapus keduanya. Alasan untuk memilih `-r` bukan sekadar kerapian: bila akun dihapus tanpa `-r`, file-filenya tetap dimiliki oleh UID yang kini tidak bertemu nama. Jika kemudian dibuat user baru dengan UID yang sama, user itu mewarisi semua file lama.

```console
[root@host ~]# useradd bagus
[root@host ~]# ls -l /home
drwx------. 3 bagus bagus 74 Mar  4 15:22 bagus
[root@host ~]# userdel bagus
[root@host ~]# ls -l /home
drwx------. 3 1001 1001 74 Mar  4 15:22 bagus
[root@host ~]# useradd -u 1001 sinta
[root@host ~]# ls -l /home
drwx------. 3 sinta sinta 74 Mar  4 15:23 sinta
drwx------. 3 sinta sinta 74 Mar  4 15:22 bagus
```

Sekarang `sinta` memiliki semua file milik `bagus`. Karena itu banyak kebijakan organisasi melarang penghapusan akun dan memilih penguncian saja. Root dapat menemukan berkas tanpa pemilik dengan `find / -nouser -o -nogroup`. Sebelum menghapus, periksa proses yang masih berjalan dan file milik user, hentikan proses atau minta logout, lalu salin data yang masih dibutuhkan.

```bash
ps -u nadia
find / -xdev -user nadia -ls 2>/dev/null
sudo userdel -r nadia
getent passwd nadia
```

> [!CAUTION]
> `userdel -r` menghapus home directory dan mail spool tanpa konfirmasi. Pastikan tidak ada data yang masih diperlukan dan tidak ada proses yang berjalan atas nama user tersebut.

## Password awal dan rentang UID

`passwd <nama>` memasang password awal atau mengganti password yang ada. Root boleh menetapkan nilai apa pun. User biasa wajib memilih password minimal delapan karakter, bukan kata kamus, bukan nama akunnya, dan bukan password lama. Sistem tetap memberi peringatan untuk password pendek, tetapi root dapat mengulang pengetikan dan perubahan tetap berhasil.

```console
[root@host ~]# passwd bagus
Changing password for user bagus.
New password: redhat
BAD PASSWORD: The password is shorter than 8 characters
Retype new password: redhat
passwd: all authentication tokens updated successfully.
```

RHEL membagi UID menjadi beberapa wilayah:

| UID | Penggunaan |
| --- | --- |
| 0 | Superuser `root`. |
| 1-200 | Akun sistem yang ditetapkan statis untuk proses sistem. |
| 201-999 | UID dinamis untuk proses sistem yang tidak memiliki file di sistem ini. |
| 1000 ke atas | User biasa tanpa hak istimewa. |

RHEL 6 dan lebih lama memakai 1-499 untuk akun sistem dan UID di atas 500 untuk user biasa. Rentang `useradd` dan `groupadd` bisa diubah di `/etc/login.defs` bila konvensi lama harus dipertahankan.

## Memeriksa hasil

Gunakan `getent` dan `id` untuk memverifikasi setiap perubahan. Daftar user manusia dapat disaring dengan UID 1000 ke atas.

```bash
getent passwd | awk -F: '$3 >= 1000 && $3 < 65534 {print $1, $3}'
sudo passwd -S nadia
```

> [!TIP]
> Bila `useradd` mengeluh grup sudah ada atau UID sudah dipakai, periksa dengan `getent group <nama>` dan `getent passwd <uid>` sebelum mengulang perintah dengan opsi lain.

## Referensi

Man page `useradd`(8), `usermod`(8), dan `userdel`(8).

## Checklist

- [ ] Membuat user dengan `useradd -m`, shell, komentar, dan grup tambahan yang jelas.
- [ ] Menambahkan grup dengan `usermod -aG` dan memahami risiko `-G` tanpa `-a`.
- [ ] Memindahkan home directory dengan `usermod -d ... -m`.
- [ ] Memeriksa proses dan file milik user sebelum menjalankan `userdel -r`.
- [ ] Memverifikasi akun dengan `getent passwd` dan `id`.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Guided Exercise: Mengelola Akun User Lokal](/system-administration/043-guided-exercise-mengelola-akun-user-lokal), dan [Mengelola Password User](/system-administration/046-mengelola-password-user).
