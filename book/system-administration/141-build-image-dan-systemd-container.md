# Build Image dan Container dengan systemd

Container yang dijalankan manual akan berhenti saat sesi berakhir atau setelah reboot. Untuk layanan jangka panjang, image perlu dibangun dengan rapi dan container dikelola systemd. Pelajaran ini membahas Containerfile, buildah, skopeo, jaringan Podman, Quadlet, serta pembersihan dan keamanan.

## Membangun image dengan Containerfile

Image bisa dibangun dari Containerfile. Contoh sederhana:

```dockerfile
FROM registry.access.redhat.com/ubi9/ubi-minimal
RUN microdnf install -y python3 && microdnf clean all
COPY app.py /opt/app.py
EXPOSE 8080
USER 1001
CMD ["python3", "/opt/app.py"]
```

Bangun dan uji:

```bash
podman build -t localapp:1.0 .
podman run -d --name app -p 8080:8080 localapp:1.0
podman images
```

Gunakan tag yang jelas, jangan hanya `latest`. Hindari menaruh rahasia di Containerfile atau image. Jalankan proses sebagai user non-root di dalam container, seperti `USER 1001`. `buildah` menawarkan alur serupa secara manual, misalnya `buildah bud -t localapp:1.0 .` dan `buildah images`, berguna saat membangun image tanpa Podman penuh.

## Memeriksa dan menyalin image dengan skopeo

Skopeo memeriksa dan menyalin image tanpa menjalankannya:

```bash
skopeo inspect docker://registry.access.redhat.com/ubi9/ubi-minimal
skopeo inspect --config docker://registry.access.redhat.com/ubi9/ubi-minimal
skopeo copy \
  docker://registry.access.redhat.com/ubi9/ubi-minimal \
  oci:/srv/images/ubi9:minimal
```

Gunakan `skopeo inspect` untuk memeriksa arsitektur, digest, dan label sebelum image dipakai. Menyalin ke direktori lokal berguna untuk lingkungan tanpa internet.

## Jaringan dan DNS container

Container mendapat nama dan bisa saling berkomunikasi melalui jaringan Podman. Buat jaringan khusus agar resolusi nama berfungsi:

```bash
podman network create appnet
podman network ls
podman network inspect appnet
podman run -d --name db --network appnet postgres:15
podman run -d --name api --network appnet -p 8080:8080 localapp:1.0
```

Pada jaringan yang sama, nama container menjadi nama DNS. Container di jaringan default tidak selalu mendapat resolusi nama, jadi buat jaringan khusus untuk aplikasi multi-container.

## Menjalankan container dengan systemd lewat Quadlet

Di RHEL 9, cara yang disarankan adalah Quadlet, yaitu file `.container` di direktori systemd user:

```ini
# ~/.config/containers/systemd/web.container
[Unit]
Description=Web container

[Container]
Image=nginx
PublishPort=8080:8080
Volume=/srv/webdata:/usr/share/nginx/html:Z

[Install]
WantedBy=default.target
```

Muat ulang dan aktifkan:

```bash
systemctl --user daemon-reload
systemctl --user enable --now web.service
systemctl --user status web.service
loginctl enable-linger $USER
journalctl --user -u web.service
```

`loginctl enable-linger` memungkinkan layanan user berjalan walau user tidak login dan menyala saat boot. Untuk layanan sistem, letakkan unit di `/etc/containers/systemd/` dengan konteks root. `podman generate systemd` masih ada, tetapi Quadlet lebih ringkas dan tidak menghasilkan file unit statis yang perlu diperbarui manual.

## Pembersihan, keamanan, dan checklist

Bersihkan resource yang tidak terpakai secara berkala:

```bash
podman ps -a
podman container prune
podman image prune
podman system df
```

Hati-hati, `podman system prune -a` menghapus image dan container yang tidak terpakai. Sebelum menjalankan Containerfile atau image pihak ketiga, pahami asalnya. Jangan memakai `--privileged` kecuali benar-benar perlu, jangan mount socket container runtime ke container lain, dan batasi akses ke image dengan tag atau digest yang tetap. Utamakan rootless untuk aplikasi biasa dan gunakan root hanya bila layanan memang memerlukan.

- [ ] Image memakai tag jelas dan proses berjalan sebagai non-root.
- [ ] Container jangka panjang dikelola Quadlet dan log dibaca lewat journal.
- [ ] Linger aktif sehingga layanan user menyala setelah reboot.
- [ ] Resource lama dibersihkan dan rahasia tidak tersimpan di image.
