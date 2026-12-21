# Merencanakan Firewall dan Mengaudit Port Terbuka

Firewall yang rapi dimulai dari daftar layanan yang benar-benar mendengarkan, bukan dari daftar aturan yang kebetulan sudah ada. Pelajaran ini membahas cara menginventarisasi port, mencocokkannya dengan aturan firewalld, membuktikan hasil dari host lain, dan mencatat setiap perubahan.

## Menginventarisasi port yang mendengarkan

Jalankan audit dengan hak root agar nama proses terlihat:

```bash
sudo ss -tulpn
sudo ss -tlnp | grep -E ':22|:80|:443'
sudo systemctl list-sockets --no-pager
```

Contoh output (nilai dapat berbeda):

```text
$ sudo ss -tlnp | grep -E ':22|:80|:443'
LISTEN 0 128 0.0.0.0:22 0.0.0.0:* users:(("sshd",pid=1120,fd=3))
LISTEN 0 511 0.0.0.0:80 0.0.0.0:* users:(("httpd",pid=1534,fd=4))
$ curl -sS -I --max-time 5 http://192.0.2.10/
HTTP/1.1 200 OK
Server: Apache/2.4.57 (Red Hat Enterprise Linux)
```

Perhatikan alamat bind. Layanan yang hanya mendengarkan di `127.0.0.1` atau `::1` tidak dapat diakses dari jaringan luar, sehingga biasanya tidak perlu aturan firewall. Alamat `0.0.0.0`, `*`, atau `[::]` berarti layanan terbuka di semua antarmuka. Socket activation systemd bisa membuat proses induk terlihat sebagai `systemd`; cocokkan dengan `systemctl list-sockets`.

## Memetakan layanan ke aturan firewalld

Lihat zona aktif dan semua aturan yang berlaku:

```bash
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --get-default-zone
sudo firewall-cmd --list-all-zones
sudo firewall-cmd --zone=public --list-all
sudo firewall-cmd --zone=public --list-rich-rules
```

Cocokkan setiap port dengan definisi service. `firewall-cmd --info-service=ssh` menampilkan port yang dibuka oleh nama service tersebut. Beberapa pemetaan umum: `ssh` = 22/tcp, `http` = 80/tcp, `https` = 443/tcp, `nfs` = 2049/tcp, `samba` = 139 dan 445/tcp ditambah 137 dan 138/udp. Jika aplikasi tidak punya definisi service, buka port secara eksplisit dan catat alasannya. Detail zone dan rich rule ada di [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service) dan [Rich Rule dan Hardening Jaringan](/system-administration/131-rich-rule-dan-hardening-jaringan).

Prinsipnya adalah least exposure: buka hanya port yang dibutuhkan, dari sumber yang membutuhkan, di zona yang benar. Jika layanan berada di belakang reverse proxy di mesin yang sama, port backend cukup mendengarkan di localhost. Jangan menambah `--add-service` hanya karena ada kebiasaan lama; pastikan ada pemilik layanan yang bisa dihubungi.

## Membuktikan hasil dari host lain

Pengujian dari server sendiri tidak cukup karena loopback melewati aturan masuk. Gunakan VM atau host kedua:

```bash
nc -zv 192.0.2.10 22
curl -sS -I --max-time 5 http://192.0.2.10/
timeout 3 bash -c '</dev/tcp/192.0.2.10/25' && echo terbuka || echo tertutup
```

Jika `nc` tidak tersedia, `curl --max-time` atau pemeriksaan `/dev/tcp` di bash cukup untuk membedakan terbuka dan tertutup. Uji dari dalam subnet yang diizinkan dan, bila ada, dari host di luar subnet tersebut. Respons HTTP atau banner SSH membuktikan port terbuka; timeout atau koneksi ditolak menunjukkan aturan memblokir. Ini juga cara memverifikasi rich rule sebelum dianggap selesai.

> [!TIP]
> Pengujian dari server sendiri melewati loopback dan tidak membuktikan aturan masuk. Selalu uji dari host kedua, lalu catat perintah dan hasilnya di tiket perubahan.

## Mendokumentasikan perubahan

Setiap aturan yang dibuka harus punya pemilik dan tanggal kedaluwarsa. Catat minimal: tanggal, admin, layanan dan port, protokol, zona, source yang diizinkan, alasan bisnis, hasil pengujian dari host lain, dan perintah rollback. Simpan di tiket perubahan atau runbook, bukan hanya di riwayat shell. Setelah aturan dibuka, jalankan `firewall-cmd --permanent`, `--reload`, lalu verifikasi ulang. Jangan mencampur perubahan manual `nft` dengan firewalld. Tinjau daftar aturan secara berkala dan hapus aturan yang layanannya sudah dipensiunkan.

> [!WARNING]
> Perubahan langsung dengan `nft` bisa hilang saat firewalld reload atau reboot dan bertentangan dengan aturan zone. Gunakan rich rule atau direct rule firewalld bila aturan perlu persisten.

## Checklist

- [ ] `ss -tulpn` mencatat semua listener dan alamat bind-nya.
- [ ] Setiap port terbuka punya definisi service atau alasan port manual.
- [ ] Hasil diuji dari host lain, bukan hanya localhost.
- [ ] Perubahan permanen disimpan dan diverifikasi setelah `--reload`.
- [ ] Dokumentasi perubahan memuat pemilik dan rencana rollback.

Pelajaran terkait: [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service), [Rich Rule dan Hardening Jaringan](/system-administration/131-rich-rule-dan-hardening-jaringan), dan [Guided Exercise 27: Firewalld dan Audit Port](/system-administration/133-guided-exercise-27-firewalld).
