# Lab: Menjalankan Container

## Skenario

Tim Anda membutuhkan layanan web container yang tetap menyala setelah server reboot, tanpa ada yang login lebih dulu. Gunakan Podman rootless, Quadlet, dan systemd user. Layanan bernama `webapp.service` harus menyajikan halaman dari `/srv/webapp` pada port 8080 dan menulis log ke journal.

## Tujuan

- Quadlet berada di `~/.config/containers/systemd/webapp.container` dan memakai nama image lengkap.
- Container mempublikasikan port 8080, memasang `/srv/webapp` ke `/usr/share/nginx/html` dengan `:Z`, dan diberi nama `webapp`.
- `systemctl --user is-active webapp.service` bernilai `active` dan `curl http://127.0.0.1:8080` menampilkan konten dari `/srv/webapp`.
- `loginctl show-user "$USER" -p Linger` bernilai `Linger=yes`.
- Setelah `podman kill webapp`, layanan kembali aktif dalam beberapa detik.
- Setelah VM di-reboot, layanan aktif tanpa start manual.
- `journalctl --user -u webapp.service` menampilkan log layanan.
- Semua artefak lab dapat dihapus tanpa sisa container, port, atau unit.

## Persiapan

Siapkan VM lab RHEL 9 dengan user biasa bersudo, Podman terpasang, dan akses ke image `docker.io/library/nginx:stable` atau image lokal. Buat snapshot sebelum reboot pengujian. Dasar Quadlet dan linger ada di [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).

> [!WARNING]
> Anda akan me-reboot VM dan mengubah unit systemd user. Lakukan hanya di VM lab yang bisa dipulihkan lewat snapshot atau konsol, dan pastikan akses konsol tersedia sebelum reboot. Linger membuat layanan user tetap berjalan setelah logout; catat kondisi awalnya agar bisa dikembalikan.

## Langkah 1: Siapkan konten host

```bash
sudo mkdir -p /srv/webapp
sudo chown "$USER" /srv/webapp
echo '<h1>Aplikasi Web Tim</h1>' > /srv/webapp/index.html
ls -Zd /srv/webapp
```

Pastikan direktori dimiliki user Anda karena layanan berjalan rootless.

## Langkah 2: Tulis file Quadlet

Buat `~/.config/containers/systemd/webapp.container`:

```ini
[Unit]
Description=Webapp container

[Container]
Image=docker.io/library/nginx:stable
ContainerName=webapp
PublishPort=8080:80
Volume=/srv/webapp:/usr/share/nginx/html:Z

[Service]
Restart=always

[Install]
WantedBy=default.target
```

`Restart=always` adalah direktif systemd, bukan direktif Podman. Pastikan image sudah ada secara lokal agar layanan tidak bergantung pada registry saat boot.

## Langkah 3: Aktifkan linger dan layanan

```bash
loginctl enable-linger "$USER"
systemctl --user daemon-reload
systemctl --user start webapp.service
systemctl --user is-active webapp.service
systemctl --user status webapp.service --no-pager
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl --user is-active webapp.service
active
$ loginctl show-user "$USER" -p Linger
Linger=yes
```

## Langkah 4: Verifikasi akses dan log

```bash
curl -s http://127.0.0.1:8080
podman ps
ls -Zd /srv/webapp
journalctl --user -u webapp.service -n 10 --no-pager
```

`curl` harus menampilkan `Aplikasi Web Tim`, label `/srv/webapp` harus bertipe `container_file_t`, dan journal menampilkan log container.

## Langkah 5: Uji pemulihan dan reboot

```bash
podman kill webapp
sleep 5
systemctl --user is-active webapp.service
curl -sI http://127.0.0.1:8080 | head -n 1
sudo reboot
```

Setelah login kembali, tanpa start manual jalankan:

```bash
systemctl --user is-active webapp.service
curl -s http://127.0.0.1:8080
ss -ltn '( sport = :8080 )'
```

Simpan output `loginctl show-user`, `systemctl --user status`, dan `journalctl --user` ke `~/bukti-29.txt`.

## Kriteria verifikasi

- Layanan aktif dan menyajikan konten dari `/srv/webapp` setelah reboot tanpa login.
- Restart otomatis terbukti setelah `podman kill`.
- Log terbaca lewat journal user.
- Volume memakai `:Z` tanpa error SELinux.
- Pembersihan menyisakan `podman ps -a` kosong dan port 8080 tertutup.

## Pembersihan dan pemulihan

```bash
systemctl --user stop webapp.service
rm -f ~/.config/containers/systemd/webapp.container
systemctl --user daemon-reload
podman ps -a
ss -ltn '( sport = :8080 )'
```

Hapus image hanya jika tidak dipakai lab lain, dan kembalikan linger ke kondisi awal bila sebelumnya tidak aktif:

```bash
podman rmi docker.io/library/nginx:stable
loginctl disable-linger "$USER"
```

> [!CAUTION]
> `podman rmi` menghapus image secara permanen. Pastikan file Quadlet sudah dihapus dan `systemctl --user daemon-reload` dijalankan agar unit tidak membuat container lagi.

**Tugas lanjutan:** buat secret dengan `printf '%s' '<token>' | podman secret create webapp_token -`, tambahkan `Secret=webapp_token` di bagian `[Container]`, lalu buktikan file `/run/secrets/webapp_token` tersedia di dalam container tanpa nilainya muncul di `podman inspect`.

Pelajaran terkait: [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), [Guided Exercise: Siklus Hidup Container](/system-administration/226-guided-exercise-siklus-hidup-container), dan [Review Komprehensif](/system-administration/229-review-komprehensif).
