# Lab: Menjalankan Container

## Skenario

Tim Anda membutuhkan layanan web container yang berjalan rootless, menyajikan konten dari `/srv/webapp`, membuka port 8080 di firewall, memakai secret untuk kredensial aplikasi, dan tetap aktif setelah reboot. Anda diminta mengelola layanan dengan Quadlet, memverifikasi dari host dan klien lain, lalu membuat backup konfigurasi.

## Tujuan

- Layanan `portal.service` aktif, menyajikan konten `/srv/webapp` di port 8080, dan berjalan rootless.
- Container memasang volume `/srv/webapp` dengan `:Z` dan memakai secret `portal_token`.
- Port 8080 dibuka permanen di firewalld dan dapat diakses klien lain.
- Layanan aktif kembali setelah reboot tanpa login manual.
- Secret tidak terlihat di `podman inspect` maupun environment container.
- Backup konfigurasi dan laporan verifikasi tersedia.

## Persiapan

Siapkan VM lab RHEL 9 dengan user biasa bersudo, Podman terpasang, akses ke image `docker.io/library/nginx:stable`, akses konsol, dan snapshot. Siapkan klien lain di jaringan lab untuk menguji port 8080. Dasar Quadlet dan secret ada di [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).

> [!CAUTION]
> Lab ini membuka port di firewall dan me-reboot VM. Pastikan Anda memiliki akses konsol dan snapshot. Jangan menonaktifkan SELinux atau firewalld untuk membuat layanan berjalan.

## Langkah 1: Siapkan konten, image, dan secret

```bash
sudo mkdir -p /srv/webapp
sudo chown "$USER" /srv/webapp
echo '<h1>Portal Container</h1>' > /srv/webapp/index.html
podman pull docker.io/library/nginx:stable
printf '%s' 'token-lab-rahasia' | podman secret create portal_token -
podman secret ls
```

Pastikan `/srv/webapp` dimiliki user yang menjalankan layanan.

## Langkah 2: Tulis file Quadlet

Buat `~/.config/containers/systemd/portal.container`:

```ini
[Unit]
Description=Portal web container

[Container]
Image=docker.io/library/nginx:stable
ContainerName=portal
PublishPort=8080:80
Volume=/srv/webapp:/usr/share/nginx/html:Z
Secret=portal_token

[Service]
Restart=always

[Install]
WantedBy=default.target
```

## Langkah 3: Aktifkan layanan dan firewall

```bash
loginctl enable-linger "$USER"
systemctl --user daemon-reload
systemctl --user start portal.service
systemctl --user is-active portal.service
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
```

## Langkah 4: Verifikasi lokal dan dari klien

```bash
curl -s http://127.0.0.1:8080
ls -Zd /srv/webapp
podman exec portal test -s /run/secrets/portal_token && echo "secret ada"
podman inspect portal --format '{{.Config.Env}}'
podman logs --tail 5 portal
```

Dari klien lain di jaringan lab:

```bash
curl -s http://192.0.2.10:8080
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl --user is-active portal.service
active
$ curl -s http://192.0.2.10:8080
<h1>Portal Container</h1>
$ podman exec portal test -s /run/secrets/portal_token && echo "secret ada"
secret ada
```

Environment container tidak boleh memuat nilai token; token hanya tersedia sebagai file di `/run/secrets/portal_token`.

## Langkah 5: Uji reboot dan buat backup

```bash
sudo reboot
```

Setelah login kembali, tanpa start manual:

```bash
systemctl --user is-active portal.service
curl -s http://127.0.0.1:8080
sudo firewall-cmd --list-all
podman ps
journalctl --user -u portal.service -n 20 --no-pager
```

Buat arsip konfigurasi dan laporan:

```bash
tar -czf ~/backup-portal-$(date +%F).tar.gz \
  ~/.config/containers/systemd/portal.container /srv/webapp /etc/fstab
tar -tzf ~/backup-portal-*.tar.gz | head
```

Jangan menyimpan nilai secret di laporan atau arsip.

## Kriteria verifikasi

- `systemctl --user is-active portal.service` bernilai `active` setelah reboot.
- `curl` dari host dan klien lain menampilkan `Portal Container`.
- `ls -Zd /srv/webapp` menunjukkan `container_file_t`.
- `firewall-cmd --list-all` menampilkan `8080/tcp`.
- `/run/secrets/portal_token` ada di container, sedangkan nilainya tidak muncul di `podman inspect`.
- `journalctl --user -u portal.service` menampilkan log layanan.

## Pembersihan dan pemulihan

```bash
systemctl --user stop portal.service
rm -f ~/.config/containers/systemd/portal.container
systemctl --user daemon-reload
podman secret rm portal_token
sudo firewall-cmd --permanent --remove-port=8080/tcp
sudo firewall-cmd --reload
podman ps -a
ss -ltn '( sport = :8080 )'
```

Kembalikan linger ke kondisi awal bila sebelumnya tidak aktif dengan `loginctl disable-linger "$USER"`. Hapus image hanya bila tidak dipakai lab lain.

Pelajaran terkait: [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), [Lab: Menjalankan Container](/system-administration/227-lab-menjalankan-container), dan [Review Komprehensif](/system-administration/229-review-komprehensif).
