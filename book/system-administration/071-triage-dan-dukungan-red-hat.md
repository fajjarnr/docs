# Triage dan Dukungan Red Hat

Tugas administrator tidak berhenti pada menemukan gejala. Ia perlu mengumpulkan bukti, memisahkan gejala dari penyebab, lalu membuka tiket dukungan dengan informasi yang memadai. Pelajaran ini membahas triage terstruktur, pemeriksaan layanan, `sos report`, dan alur dukungan Red Hat.

## Triage terstruktur dan catatan

Biasakan menulis catatan singkat selama investigasi: waktu, gejala, perintah yang dijalankan, hasil, dan kesimpulan sementara. Formatnya tidak perlu rumit. Contoh:

```text
10:15 - User melaporkan aplikasi tidak bisa diakses.
10:17 - ss -tulpn: port 8080 tidak listening.
10:18 - systemctl status app: failed, exit code 1.
10:20 - journalctl -u app: error membaca /etc/app/config.yml.
10:25 - Perbaiki izin file, restart service, port listening.
```

Jangan menebak penyebab sebelum memeriksa bukti. Setiap kesimpulan harus merujuk pada keluaran perintah atau log. Jika bukti belum cukup, tulis apa yang belum diketahui dan langkah berikutnya. Catatan yang rapi mempercepat serah terima ke tim lain dan mengurangi pertanyaan berulang.

## Investigasi kasus layanan

Untuk layanan tertentu, gabungkan status, log, dan uji konfigurasi. Contoh kasus: `nginx` gagal start setelah file konfigurasi baru ditambahkan.

```bash
systemctl status nginx --no-pager
sudo nginx -t
sudo journalctl -u nginx --since "2026-12-21 14:00" --no-pager
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl status nginx --no-pager
● nginx.service - The nginx HTTP and reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; preset: disabled)
     Active: failed (Result: exit-code) since Mon 2026-12-21 14:03:11 WIB; 2min ago
    Process: 4127 ExecStartPre=/usr/sbin/nginx -t (code=exited, status=1/FAILURE)
$ sudo nginx -t
nginx: [emerg] unknown directive "server_nam" in /etc/nginx/conf.d/app.conf:3
nginx: configuration file /etc/nginx/nginx.conf test failed
$ sudo journalctl -u nginx --since "2026-12-21 14:00" --no-pager | tail -2
Dec 21 14:03:11 lab01 nginx[4127]: nginx: [emerg] unknown directive "server_nam" in /etc/nginx/conf.d/app.conf:3
Dec 21 14:03:11 lab01 systemd[1]: nginx.service: Failed with result 'exit-code'.
```

`systemctl status` menunjukkan exit code terakhir dan beberapa baris log. Uji konfigurasi membuktikan apakah file konfigurasi valid tanpa menerapkan perubahan. Pola yang sama berlaku untuk layanan lain:

| Layanan | Uji konfigurasi |
|---------|-----------------|
| nginx | `sudo nginx -t` |
| httpd | `sudo apachectl configtest` atau `sudo httpd -t` |
| sshd | `sudo sshd -t` |
| BIND | `sudo named-checkconf` |

Alurnya: baca status dan exit code, uji konfigurasi, lalu baca journal pada rentang waktu kejadian. Jika masalah mulai pukul 14:00, batasi query `journalctl --since` dan `--until` ke rentang tersebut agar tidak tenggelam dalam log lama. Simpan keluaran mentah sebelum restart; restart dapat menghapus jejak status kegagalan terakhir.

> [!TIP]
> Jalankan uji konfigurasi dan salin `journalctl` ke file sebelum restart layanan. Restart yang berhasil dapat menimpa status gagal sehingga kronologi insiden sulit direkonstruksi.

## Mengumpulkan bukti dengan sos report

Jika bukti perlu dikirim ke dukungan Red Hat, `sos report` mengumpulkan konfigurasi, log, dan daftar paket ke arsip di `/var/tmp`. Langkah lengkap, opsi plugin, dan peninjauan data sensitif sebelum pengiriman dibahas di [Dukungan Red Hat dan Bertanya Efektif](/system-administration/021-support-dan-bertanya-efektif). Untuk kasus dengan nomor tiket, cukup jalankan `sudo sos report --batch --case-id=<nomor-tiket>`, lalu periksa arsip sebelum mengirimkannya.

## Membuka kasus dukungan Red Hat

Dukungan Red Hat memerlukan langganan aktif. Periksa dengan `subscription-manager status` dan `subscription-manager identity`. Jika status tidak valid, perbaiki langganan atau daftarkan ulang sebelum membuka kasus.

```bash
subscription-manager status
subscription-manager identity
dnf repolist
```

Saat membuka kasus, siapkan informasi berikut:

- Versi RHEL yang tepat, dari `cat /etc/redhat-release` atau `hostnamectl`.
- Kernel aktif, dari `uname -r`. Jika masalah muncul setelah update, sebutkan versi sebelumnya.
- Waktu kejadian, zona waktu, dan apakah masalah bisa direproduksi.
- Gejala yang terlihat dan pesan error persis, disalin dari log.
- Perubahan terakhir: pembaruan paket, perubahan konfigurasi, atau perubahan jaringan.
- Sos report yang sudah dibuat.

Gunakan severity yang sesuai. Jika layanan produksi mati total, severity tinggi wajar. Jika hanya pertanyaan konfigurasi, gunakan severity rendah agar tidak menyalahgunakan jalur darurat. Setelah kasus dibuat, terus perbarui tiket dengan temuan baru dan hasil uji, bukan hanya menunggu balasan. Eskalasi ke jalur manajemen dukungan sebaiknya disertai ringkasan bukti, dampak bisnis, dan langkah yang sudah dicoba.

## Checklist

- [ ] Catatan investigasi memuat waktu, perintah, hasil, dan kesimpulan berbasis bukti.
- [ ] Status, log, dan uji konfigurasi layanan diperiksa sebelum menyimpulkan.
- [ ] `sos report` dibuat setelah kejadian dan data sensitif ditinjau.
- [ ] Tiket memuat versi, kernel, waktu, gejala, perubahan terakhir, dan severity yang wajar.

Pelajaran terkait: [Dukungan Red Hat dan Bertanya Efektif](/system-administration/021-support-dan-bertanya-efektif), [Quick Health Check Server](/system-administration/070-quick-health-check-server), dan [Lab 15: Triage dan Laporan Insiden](/system-administration/074-lab-15-triage-insiden).
