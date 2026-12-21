# Guided Exercise 07: Membuat dan Mengelola Akun

Latihan ini merangkai perintah akun yang sudah dipelajari: membuat grup dan user, mengatur password awal, memaksa penggantian password, memberi delegasi sudo terbatas, lalu mengunci dan membuka akun. Latihan ini melanjutkan [Mengelola Akun dan Password](/system-administration/031-mengelola-akun-dan-password) dan [Kebijakan Password dan Delegasi sudo](/system-administration/032-kebijakan-password-dan-sudo). Semua dikerjakan di mesin lab dengan akses root atau sudo.

## Tujuan dan persiapan

Setelah menyelesaikan latihan, Anda dapat membuat user dengan home directory dan grup tambahan, mengunci akun, serta menguji aturan sudo dari user biasa. Pastikan Anda bisa menjalankan `sudo`, repositori tidak diperlukan, dan tidak ada user bernama `opslatihan` atau `ranilab` yang sudah dipakai.

## Langkah

1. Periksa kondisi awal agar tidak menimpa akun yang ada.

```bash
id opslatihan 2>/dev/null; id ranilab 2>/dev/null
```

2. Buat grup dan user. User diberi home directory, shell bash, dan grup tambahan.

```bash
sudo groupadd opslatihan
sudo useradd -m -s /bin/bash -G opslatihan ranilab
sudo passwd ranilab
```

Masukkan password sementara yang memenuhi kebijakan, misalnya kombinasi panjang tanpa kata kamus. Catat password itu hanya selama latihan.

3. Paksa user mengganti password pada login pertama, lalu periksa statusnya.

```bash
sudo chage -d 0 ranilab
sudo chage -l ranilab
sudo passwd -S ranilab
```

Baris `passwd -S` harus menunjukkan masa berlaku password dan status `PS` atau terkunci sesuai kondisi.

4. Buat aturan sudo terbatas untuk grup `opslatihan`. Hanya perintah status layanan dan pembacaan log yang diizinkan.

```bash
sudo visudo -f /etc/sudoers.d/opslatihan
```

Isi dengan:

```text
Cmnd_Alias CEK_LAYANAN = /usr/bin/systemctl status sshd --no-pager, /usr/bin/journalctl -u sshd -n 50 --no-pager
%opslatihan ALL=(root) CEK_LAYANAN
```

Simpan, lalu validasi:

```bash
sudo chmod 0440 /etc/sudoers.d/opslatihan
sudo visudo -c
```

5. Uji dari identitas user. Buka sesi baru dengan `su - ranilab`, login memakai password sementara, lalu ganti password saat diminta.

```bash
su - ranilab
id
sudo -l
sudo systemctl status sshd --no-pager
sudo cat /etc/shadow
```

Perintah terakhir harus ditolak. Keluar dari sesi user dengan `exit` sebelum lanjut, atau gunakan terminal terpisah.

6. Kunci akun, uji penolakan login, lalu buka kembali.

```bash
sudo passwd -l ranilab
sudo passwd -S ranilab
sudo passwd -u ranilab
sudo chage -E 0 ranilab
sudo chage -E -1 ranilab
```

> [!WARNING]
> `sudo passwd -l ranilab` tidak memblokir login kunci SSH. Untuk menolak semua login, gunakan `sudo chage -E 0 ranilab`.

## Verifikasi

Jalankan pemeriksaan berikut dari akun admin:

```bash
getent group opslatihan
id ranilab
sudo -l -U ranilab
sudo visudo -c
```

Contoh output (nilai dapat berbeda):

```text
$ getent group opslatihan
opslatihan:x:1001:ranilab
$ id ranilab
uid=1001(ranilab) gid=1002(ranilab) groups=1002(ranilab),1001(opslatihan)
$ sudo visudo -c
/etc/sudoers: parsed OK
/etc/sudoers.d/opslatihan: parsed OK
```

Kriteria berhasil: `ranilab` berada di grup `opslatihan`, aturan sudo hanya mencantumkan dua perintah, `visudo -c` melaporkan parsed OK, dan percobaan `sudo cat /etc/shadow` sebagai `ranilab` ditolak. Uji juga bahwa setelah akun dikunci, login password gagal, dan setelah dibuka kembali login berhasil.

## Catatan troubleshooting

Jika `sudo -l` sebagai `ranilab` tidak menampilkan aturan, periksa kepemilikan dan mode file (`ls -l /etc/sudoers.d/opslatihan`) serta pastikan nama file tidak berakhiran titik. Jika user tidak bisa login setelah `passwd -l`, ingat bahwa kunci password tidak memblokir kunci SSH; gunakan `chage -E 0` untuk menolak semua login. Bila `chage -E -1` tidak mencabut masa berlaku di sistem tertentu, gunakan `usermod -e ""`.

Setelah latihan, hapus akun dan aturannya agar sistem bersih:

> [!CAUTION]
> `sudo userdel -r ranilab` menghapus home directory user. Pastikan tidak ada data yang masih diperlukan sebelum pembersihan.

```bash
sudo rm /etc/sudoers.d/opslatihan
sudo userdel -r ranilab
sudo groupdel opslatihan
sudo visudo -c
```

Pelajaran terkait: [Mengelola Akun dan Password](/system-administration/031-mengelola-akun-dan-password), [Kebijakan Password dan Delegasi sudo](/system-administration/032-kebijakan-password-dan-sudo), dan [Lab 07: Tim Operasi dan Delegasi sudo](/system-administration/034-lab-07-delegasi-sudo).
