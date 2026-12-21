# Mengelola Akun User Lokal

Setelah memahami database akun, langkah berikutnya adalah membuat, mengubah, dan menghapus user dengan perintah resmi. Pelajaran ini membahas `useradd`, `usermod`, dan `userdel`, termasuk opsi yang sering dipakai dan jebakan yang perlu dihindari. Pengaturan password dibahas terpisah di [Mengelola Password User](/system-administration/046-mengelola-password-user).

## Membuat user dengan useradd

`useradd` membuat entri di `/etc/passwd`, `/etc/shadow`, dan `/etc/group`. Opsi `-m` membuat home directory dan menyalin isi `/etc/skel` ke dalamnya. Opsi `-s` menentukan shell login, `-c` mengisi komentar, `-G` menambahkan grup tambahan, `-g` menentukan grup primer, `-u` menentukan UID, dan `-d` menentukan lokasi home. Opsi `-r` membuat akun sistem dengan UID rendah.

```bash
sudo useradd -m -s /bin/bash -c "Rani Putri" -G developers rani
getent passwd rani
id rani
ls -la /home/rani
```

Contoh output (nilai dapat berbeda):

```text
rani:x:1001:1001:Rani Putri:/home/rani:/bin/bash
uid=1001(rani) gid=1001(rani) groups=1001(rani),1002(developers)
```

Nilai default `useradd` berasal dari `/etc/default/useradd` dan `/etc/login.defs`. Di RHEL 9, `CREATE_HOME yes` membuat home directory secara default, tetapi menulis `-m` secara eksplisit memperjelas maksud. User baru belum memiliki password yang dapat dipakai login sampai password diatur dengan `sudo passwd rani`.

## Mengubah akun dengan usermod

`usermod` mengubah atribut akun yang sudah ada. Untuk menambah grup tambahan, selalu gunakan `-aG`, bukan `-G` saja. Opsi `-G` tanpa `-a` mengganti seluruh daftar grup tambahan sehingga keanggotaan lama hilang.

```bash
sudo usermod -aG wheel rani
sudo usermod -c "Rani Putri (Ops)" rani
sudo usermod -s /sbin/nologin rani
sudo usermod -d /home/rani-baru -m rani
sudo usermod -l rani-ops rani
```

Opsi `-d` dengan `-m` memindahkan isi home directory ke lokasi baru. Opsi `-l` mengubah nama login, tetapi tidak mengubah nama home directory. Perubahan keanggotaan grup baru berlaku pada sesi login berikutnya, bukan pada terminal yang sedang terbuka.

## Menghapus akun dengan userdel

`userdel rani` menghapus entri akun tanpa menyentuh home directory dan mail spool. `userdel -r rani` menghapus akun beserta home directory dan mail spool. Tanpa `-r`, file milik user tertinggal dengan UID lama dan dapat ikut menjadi milik user lain bila UID dipakai ulang.

Sebelum menghapus, periksa proses yang berjalan dan file milik user. Hentikan proses atau minta user logout, salin data yang masih dibutuhkan, lalu hapus akun.

```bash
ps -u rani
find / -xdev -user rani -ls 2>/dev/null
sudo userdel -r rani
getent passwd rani
```

> [!CAUTION]
> `userdel -r` menghapus home directory dan mail spool tanpa konfirmasi. Pastikan tidak ada data yang masih diperlukan dan tidak ada proses yang berjalan atas nama user tersebut.

## Memeriksa daftar user

Gunakan `getent` dan `id` untuk memverifikasi hasil perubahan. Daftar user manusia dapat disaring dengan UID 1000 ke atas. Jangan mengedit `/etc/passwd` langsung untuk mengubah akun.

```bash
getent passwd | awk -F: '$3 >= 1000 && $3 < 65534 {print $1, $3}'
sudo passwd -S rani
```

> [!TIP]
> Jika `useradd` mengeluh grup sudah ada atau UID sudah dipakai, periksa dengan `getent group <nama>` dan `getent passwd <uid>` sebelum mengulang perintah dengan opsi lain.

## Checklist

- [ ] Membuat user dengan `useradd -m`, shell, komentar, dan grup tambahan yang jelas.
- [ ] Menambahkan grup dengan `usermod -aG` dan memahami risiko `-G` tanpa `-a`.
- [ ] Memindahkan home directory dengan `usermod -d ... -m`.
- [ ] Memeriksa proses dan file milik user sebelum menjalankan `userdel -r`.
- [ ] Memverifikasi akun dengan `getent passwd` dan `id`.

Pelajaran terkait: [Menjelaskan Konsep User dan Grup](/system-administration/038-menjelaskan-konsep-user-dan-grup), [Guided Exercise: Mengelola Akun User Lokal](/system-administration/043-guided-exercise-mengelola-akun-user-lokal), dan [Mengelola Password User](/system-administration/046-mengelola-password-user).
