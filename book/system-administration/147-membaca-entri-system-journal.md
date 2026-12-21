# Membaca Entri System Journal

`journalctl` membaca journal yang dikumpulkan `systemd-journald`. Berbeda dengan file teks, journal menyimpan metadata terstruktur sehingga pencarian dapat difilter berdasarkan unit, prioritas, waktu, PID, dan nama proses. Pelajaran ini membahas filter yang paling sering dipakai dan cara membaca metadata entri.

## Membaca dan memfilter journal

Beberapa bentuk perintah dasar:

```bash
sudo journalctl -b --no-pager
sudo journalctl -u sshd -b -n 20 --no-pager
sudo journalctl -p err -b --no-pager
sudo journalctl -n 50
sudo journalctl -f
```

`-b` membatasi ke boot saat ini, `-u` memilih unit systemd, `-p` memilih prioritas minimum, `-n` menampilkan sejumlah entri terakhir, dan `-f` mengikuti entri baru seperti `tail -f`. Opsi `--no-pager` mengirim output langsung ke terminal sehingga cocok untuk dipakai bersama `grep` atau saat menyimpan ke file. Tanpa `-u` atau filter lain, journal menampilkan seluruh sistem dan bisa sangat panjang.

Nilai prioritas yang dikenali: `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, dan `debug`. `-p err` menampilkan error dan yang lebih berat. Hasil kosong untuk `-p err` pada layanan yang sehat adalah hal normal.

## Filter waktu dan pencarian teks

`--since` dan `--until` menerima tanggal, jam, atau frasa seperti `today`, `yesterday`, dan `1 hour ago`:

```bash
sudo journalctl --since "2026-12-21 08:00:00" --until "2026-12-21 09:00:00" --no-pager
sudo journalctl -u httpd --since today --grep "timeout"
sudo journalctl -t latihan-syslog --since "10 minutes ago" --no-pager
```

Opsi `--grep` mencari pola teks di pesan. Gabungkan dengan `-u`, `-p`, atau rentang waktu untuk mempersempit hasil. Opsi `-t` memfilter berdasarkan syslog identifier, misalnya tag yang diberikan `logger -t`.

## Metadata dan format output

Setiap entri journal memiliki field seperti `_PID`, `_UID`, `_COMM`, `_SYSTEMD_UNIT`, `PRIORITY`, dan `SYSLOG_IDENTIFIER`. Anda dapat memfilter langsung dengan field tersebut:

```bash
sudo journalctl _PID=1234 -b
sudo journalctl _COMM=sshd --since "10 minutes ago" --no-pager
sudo journalctl -u sshd -o short-iso -n 3 --no-pager
```

Format default menampilkan waktu singkat tanpa tahun. Opsi `-o short-iso` menampilkan timestamp ISO dengan offset zona waktu, `-o verbose` menampilkan seluruh field, dan `-o json` menghasilkan JSON. Untuk unit yang gagal, `sudo journalctl -xeu <unit>` menampilkan penjelasan tambahan jika tersedia.

Contoh output (nilai dapat berbeda):

```text
$ sudo journalctl -u sshd -o short-iso -n 2 --no-pager
2026-12-21T08:01:12+0700 servera sshd[912]: Server listening on 0.0.0.0 port 22.
2026-12-21T08:05:44+0700 servera sshd[1234]: Accepted publickey for admin from 192.0.2.50 port 51234 ssh2
```

## Akses ke journal

Membaca journal sistem memerlukan hak root atau keanggotaan grup `systemd-journal`. Pada sesi user biasa, `journalctl` tanpa `sudo` dapat hanya menampilkan pesan milik user tersebut. Untuk memberi akses baca tanpa root:

```bash
sudo usermod -aG systemd-journal <username>
id <username>
```

Perubahan grup berlaku setelah user logout dan login kembali. Akses baca berbeda dengan akses tulis; jangan menambahkan user ke grup ini tanpa alasan.

## Membaca boot sebelumnya

Jika journal disimpan secara persisten, entri dari boot sebelumnya dapat dibaca:

```bash
sudo journalctl --list-boots
sudo journalctl -b -1 -p err --no-pager
```

Tanpa penyimpanan persisten, hanya boot saat ini yang tersedia. Cara mengaktifkan dan membatasi penyimpanan journal dibahas di [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal).

> [!TIP]
> Saat menelusuri insiden, mulai dari filter yang sempit (unit, waktu, prioritas), lalu longgarkan jika hasil kosong. Ekspor potongan yang relevan sebelum membersihkan journal atau melakukan reboot.

## Checklist

- [ ] Gunakan `-b`, `-u`, `-p`, `-n`, dan `-f` untuk mempersempit output `journalctl`.
- [ ] Filter journal berdasarkan rentang waktu dengan `--since` dan `--until`.
- [ ] Cari pola teks dengan `--grep` dan tag dengan `-t`.
- [ ] Gunakan field seperti `_PID` dan `_COMM`, serta format `short-iso` dan `verbose`.
- [ ] Berikan akses baca journal melalui grup `systemd-journal` bila diperlukan.

Pelajaran terkait: [Menyimpan System Journal](/system-administration/149-menyimpan-system-journal), [Guided Exercise: System Journal](/system-administration/148-guided-exercise-system-journal), dan [Membaca File Syslog](/system-administration/145-membaca-file-syslog).
