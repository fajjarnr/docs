# Build Image dan Container dengan systemd

Container yang dijalankan manual akan berhenti saat sesi berakhir atau setelah reboot. Untuk layanan jangka panjang, image perlu dibangun dengan rapi dan container dikelola systemd. Pelajaran ini membahas Containerfile, buildah, skopeo, jaringan Podman, Quadlet, serta pembersihan dan keamanan. Dasar siklus hidup container dibahas di [Podman Dasar dan Image](/system-administration/140-podman-dasar-dan-image).

> [!WARNING]
> Container tanpa unit systemd atau Quadlet tidak punya mekanisme restart dan tidak menyala otomatis setelah reboot. Untuk layanan yang harus hidup terus, jangan andalkan `podman run` manual; buat unit Quadlet dan aktifkan linger untuk layanan user.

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

Contoh output `podman images` setelah build (nilai dapat berbeda):

```text
REPOSITORY                                    TAG        IMAGE ID       CREATED          SIZE
localhost/localapp                            1.0        4f8a2c1d9e70   25 seconds ago   148 MB
registry.access.redhat.com/ubi9/ubi-minimal   latest     9a1c7e3b2f10   2 weeks ago      120 MB
```

Gunakan tag yang jelas, jangan hanya `latest`. Hindari menaruh rahasia di Containerfile atau image; gunakan [podman secret](/system-administration/142-jaringan-volume-dan-keamanan-podman) untuk kredensial. Jalankan proses sebagai user non-root di dalam container, seperti `USER 1001`. `buildah` menawarkan alur serupa secara manual, misalnya `buildah bud -t localapp:1.0 .` dan `buildah images`, berguna saat membangun image tanpa Podman penuh.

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

Muat ulang dan jalankan:

```bash
systemctl --user daemon-reload
systemctl --user start web.service
systemctl --user status web.service
loginctl enable-linger "$USER"
journalctl --user -u web.service
```

Contoh output `systemctl --user status web.service` (nilai dapat berbeda):

```text
● web.service - Web container
     Loaded: loaded (/home/andi/.config/containers/systemd/web.container; generated)
     Active: active (running) since Mon 2026-12-21 08:20:11 UTC; 5s ago
   Main PID: 18432 (conmon)
      Tasks: 3 (limit: 48212)
     Memory: 4.2M
```

Contoh output `loginctl show-user "$USER" -p Linger` (nilai dapat berbeda):

```text
Linger=yes
```

Unit hasil generator Quadlet bersifat *generated*, sehingga Anda tidak perlu (dan tidak bisa) menjalankan `systemctl --user enable` pada unit tersebut. Bagian `[Install]` dengan `WantedBy=default.target` sudah cukup agar unit otomatis aktif saat `daemon-reload` dan boot. `loginctl enable-linger` memungkinkan layanan user berjalan walau user tidak login dan menyala saat boot. Untuk layanan sistem, letakkan unit di `/etc/containers/systemd/` dengan konteks root. `podman generate systemd` masih ada, tetapi Quadlet lebih ringkas dan tidak menghasilkan file unit statis yang perlu diperbarui manual.

> [!TIP]
> Setelah mengubah file `.container`, selalu jalankan `systemctl --user daemon-reload` lalu `systemctl --user restart web.service`. Periksa error generator di `systemctl --user status` dan log layanan di `journalctl --user -u web.service`. Detail volume dan jaringan ada di [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman).

## Pembersihan dan keamanan

Bersihkan resource yang tidak terpakai secara berkala:

```bash
podman ps -a
podman container prune
podman image prune
podman system df
```

> [!CAUTION]
> `podman system prune -a` menghapus permanen semua image dan container yang tidak terpakai. Periksa dulu daftar yang akan dihapus dengan `podman ps -a` dan `podman images`; jangan jalankan di host yang masih melayani container penting.

Sebelum menjalankan Containerfile atau image pihak ketiga, pahami asalnya. Jangan memakai `--privileged` kecuali benar-benar perlu, jangan mount socket container runtime ke container lain, dan batasi akses ke image dengan tag atau digest yang tetap. Utamakan rootless untuk aplikasi biasa dan gunakan root hanya bila layanan memang memerlukan. Latihan layanan Quadlet lengkap ada di [Lab 29: Container Layanan dengan systemd](/system-administration/144-lab-29-container-service).

## Checklist

- [ ] Image memakai tag jelas dan proses berjalan sebagai non-root.
- [ ] Container jangka panjang dikelola Quadlet dan log dibaca lewat journal.
- [ ] Linger aktif sehingga layanan user menyala setelah reboot.
- [ ] Resource lama dibersihkan dan rahasia tidak tersimpan di image.

Pelajaran terkait: [Podman Dasar dan Image](/system-administration/140-podman-dasar-dan-image), [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman), dan [Lab 29: Container Layanan dengan systemd](/system-administration/144-lab-29-container-service).
