# Membaca Entri System Journal

`systemd-journald` menyimpan log dalam file biner terstruktur dan terindeks yang disebut journal. Selain teks pesan, setiap entri membawa metadata seperti prioritas serta fasilitas dari pesan syslog asalnya. `journalctl` membaca journal itu dan dapat menyaringnya jauh lebih tajam daripada `grep` pada file teks.

## Di mana journal disimpan

Secara default RHEL 9 menaruh journal di direktori `/run/log`, yang berada di memori dan kosong lagi setelah sistem dimatikan. Lokasi itu bisa diubah ke penyimpanan persisten agar data selamat setelah reboot, seperti dibahas di [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).

Saat dijalankan sebagai root, `journalctl` mendapat akses penuh. User biasa juga boleh menjalankannya, tetapi beberapa pesan disembunyikan oleh sistem.

## Membaca journal

Perintah tanpa argumen menampilkan seluruh journal dengan pager; tekan `q` untuk keluar. Secara default `-n` menampilkan sepuluh entri terakhir, dan jumlahnya bisa diubah:

```bash
sudo journalctl -n 5 --no-pager
sudo journalctl -b --no-pager
```

Journal menyorot pesan yang penting: prioritas `notice` dan `warning` ditampilkan tebal, sedangkan `err` ke atas berwarna merah. Kunci keberhasilan troubleshooting adalah membatasi output sampai hanya entri yang relevan tersisa.

Opsi `-f` mirip `tail -f`: ia menampilkan sepuluh baris terakhir lalu terus menulis entri baru yang masuk. Hentikan dengan Ctrl+C.

```bash
sudo journalctl -f
sudo journalctl -n 50
```

## Filter prioritas dan unit

Opsi `-p` menerima nama atau nomor prioritas dan menampilkan entri pada level itu atau lebih berat. Urutannya dari ringan ke berat adalah `debug`, `info`, `notice`, `warning`, `err`, `crit`, `alert`, `emerg`. Jadi `-p err` mencakup `err`, `crit`, `alert`, dan `emerg`.

```bash
sudo journalctl -p err -b --no-pager
sudo journalctl -u sshd.service --no-pager | tail -n 10
sudo journalctl -u sshd -b -n 20 --no-pager
```

Opsi `-u` mengambil pesan dari satu unit systemd. Nama unit boleh ditulis dengan atau tanpa akhiran `.service`. Hasil kosong untuk `-p err` pada layanan yang sehat adalah hal normal.

## Filter waktu

`--since` dan `--until` menerima format `"YYYY-MM-DD hh:mm:ss"`; tanda kutip diperlukan agar spasi tetap menjadi satu argumen. Jika jam dihilangkan, hari dianggap mulai pukul 00:00:00. Jika tanggal dihilangkan, yang dipakai adalah hari ini. Kata `yesterday`, `today`, dan `tomorrow` juga diterima.

```bash
sudo journalctl --since "2026-12-21 08:00:00" --until "2026-12-21 09:00:00" --no-pager
sudo journalctl --since today --no-pager | head -n 10
sudo journalctl --since "-1 hour" --no-pager
sudo journalctl -u httpd --since today --grep "timeout" --no-pager
```

Opsi `--grep` mencari pola di dalam pesan, sedangkan `-t` menyaring syslog identifier seperti tag yang diberikan `logger -t`. Keduanya dapat digabung dengan unit, prioritas, atau rentang waktu. Format waktu yang lebih kompleks dijelaskan di halaman manual `systemd.time(7)`.

## Field metadata dan format output

Aktifkan keluaran verbose untuk melihat semua field yang melekat pada entri. Field yang sama bisa dipakai sebagai filter:

```bash
sudo journalctl -o verbose --no-pager | head -n 30
sudo journalctl _PID=1234 -b --no-pager
sudo journalctl _COMM=sshd --since "10 minutes ago" --no-pager
sudo journalctl _SYSTEMD_UNIT=sshd.service _PID=2110 --no-pager
```

Beberapa field yang sering dipakai:

- `_COMM`: nama perintah.
- `_EXE`: path ke file executable proses.
- `_PID`: PID proses.
- `_UID`: UID user yang menjalankan proses.
- `_SYSTEMD_UNIT`: unit systemd yang memulai proses.

Beberapa filter dapat digabung dalam satu perintah untuk mencari entri dari proses tertentu dalam satu unit, seperti contoh `_SYSTEMD_UNIT=sshd.service _PID=2110` di atas. Daftar lengkap field ada di `systemd.journal-fields(7)`.

Format bawaan menampilkan waktu singkat tanpa tahun. Opsi `-o short-iso` menambahkan tanggal dan offset zona waktu, `-o verbose` menampilkan seluruh field, dan `-o json` menghasilkan JSON. Untuk unit yang gagal, `sudo journalctl -xeu <unit>` menampilkan penjelasan tambahan bila tersedia.

Contoh keluaran (nilai dapat berbeda):

```text
$ sudo journalctl -u sshd -o short-iso -n 2 --no-pager
2026-12-21T08:01:12+0700 servera sshd[912]: Server listening on 0.0.0.0 port 22.
2026-12-21T08:05:44+0700 servera sshd[1234]: Accepted publickey for admin from 192.0.2.50 port 51234 ssh2
```

## Akses baca journal

Membaca journal sistem memerlukan hak root atau keanggotaan grup `systemd-journal`. Pada sesi user biasa, `journalctl` tanpa sudo dapat hanya menampilkan pesan milik user tersebut. Untuk memberi akses baca tanpa root:

```bash
sudo usermod -aG systemd-journal <username>
id <username>
```

Perubahan grup berlaku setelah user logout dan login kembali. Akses baca berbeda dengan akses tulis; jangan menambahkan user ke grup ini tanpa alasan.

## Entri dari boot lain

`--list-boots` mencantumkan indeks boot beserta waktu mulai dan berakhirnya. Indeks `0` adalah boot saat ini, `-1` boot sebelumnya, dan seterusnya. Ada juga indeks positif yang menghitung dari awal daftar: `1` untuk boot pertama dan `2` untuk boot kedua, yang hanya bermakna bila sistem sudah reboot setidaknya dua kali.

```bash
sudo journalctl --list-boots
sudo journalctl -b -1 -p err --no-pager
```

Tanpa journal persisten, hanya boot saat ini yang tersedia. Cara mengaktifkan penyimpanan persisten dibahas di [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).

> [!TIP]
> Saat menelusuri insiden, mulai dari filter yang sempit (unit, waktu, prioritas), lalu longgarkan jika hasil kosong. Ekspor potongan yang relevan sebelum membersihkan journal atau melakukan reboot.

Rujukan lebih lanjut ada di halaman manual `journalctl(1)`, `systemd.journal-fields(7)`, dan `systemd.time(7)`, serta bagian *Troubleshooting Problems Using Log Files* di https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/configuring_basic_system_settings/index#troubleshooting-problems-using-log-files_getting-started-with-system-administration.

## Checklist

- [ ] Gunakan `-b`, `-u`, `-p`, `-n`, dan `-f` untuk mempersempit output `journalctl`.
- [ ] Filter journal berdasarkan rentang waktu dengan `--since` dan `--until`.
- [ ] Cari pola teks dengan `--grep` dan tag dengan `-t`.
- [ ] Gunakan field seperti `_PID`, `_COMM`, `_EXE`, dan `_SYSTEMD_UNIT`, serta format `short-iso` dan `verbose`.
- [ ] Berikan akses baca journal melalui grup `systemd-journal` bila diperlukan.
- [ ] Baca entri boot sebelumnya dengan indeks negatif pada `-b`.

Pelajaran terkait: [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), [Guided Exercise: System Journal](/system-administration/148-guided-exercise-system-journal), dan [Membaca File Syslog](/system-administration/145-membaca-file-syslog).
