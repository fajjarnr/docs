# Mengelola Siklus Hidup Container

Container yang dijalankan manual berhenti saat sesi berakhir atau setelah reboot. Untuk layanan jangka panjang, container perlu dikelola systemd, datanya disimpan di volume, dan kredensialnya dipisahkan dari perintah. Pelajaran ini membahas siklus hidup, volume, `podman secret`, dan Quadlet.

## Status dan perintah siklus hidup

Container melewati status created, running, paused, stopped, lalu removed. Perintah dasarnya:

```bash
podman create --name app docker.io/library/nginx:stable
podman start app
podman stop app
podman restart app
podman kill app
podman rm app
podman ps -a
```

`podman stop` mengirim sinyal berhenti dengan rapi, sedangkan `podman kill` langsung menghentikan proses. Container yang berhenti tetap menyimpan nama dan layer writable sampai `podman rm`. Opsi `podman run --rm` menghapus container otomatis setelah berhenti, cocok untuk perintah sekali jalan. `podman container prune` membersihkan container yang sudah berhenti.

> [!CAUTION]
> `podman rm` dan `podman rm -f` menghapus container beserta layer writable-nya secara permanen. Data yang tidak berada di volume atau bind mount host akan hilang.

## Menyimpan data dengan volume

Volume bernama diurus Podman dan cocok untuk data aplikasi:

```bash
podman volume create dbdata
podman run -d --name db -v dbdata:/var/lib/postgresql/data postgres:15
podman volume ls
podman volume inspect dbdata
```

Volume tetap ada setelah container dihapus, lalu dapat dipasang ke container baru. Untuk bind mount ke direktori host, tambahkan opsi SELinux:

```bash
sudo mkdir -p /srv/appdata
sudo chown "$USER" /srv/appdata
podman run --rm -v /srv/appdata:/data:Z registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'echo halo > /data/coba.txt'
ls -Zd /srv/appdata
```

Opsi `:Z` memberi label privat `container_file_t` dengan kategori MCS untuk container tersebut. Opsi `:z` memberi label bersama untuk beberapa container. Tanpa label yang benar, SELinux enforcing akan menolak akses.

> [!WARNING]
> `:Z` me-relabel seluruh isi path host. Gunakan hanya pada direktori khusus container, bukan home directory, `/srv` secara keseluruhan, atau direktori yang dibaca layanan host lain. Jangan mematikan SELinux sebagai jalan pintas.

## Kredensial dengan `podman secret`

Jangan menaruh password atau token di Containerfile, argumen `podman run`, atau variabel `-e`, karena nilainya dapat terlihat di riwayat shell dan `podman inspect`. `podman secret` menyimpan kredensial dan memasangkannya sebagai file di `/run/secrets/<nama>` di dalam container:

```bash
printf '%s' '<password-db>' | podman secret create db_password -
podman secret ls
podman run -d --name dbclient --secret db_password \
  registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'test -s /run/secrets/db_password && sleep 3600'
podman exec dbclient sh -c 'wc -c < /run/secrets/db_password'
podman secret rm db_password
```

Contoh output (nilai dapat berbeda):

```text
$ podman secret ls
ID                         NAME         DRIVER    CREATED         UPDATED
3f9c2a1b8d7e6f5c           db_password  file      12 seconds ago  12 seconds ago
```

Aplikasi membaca nilai dari file `/run/secrets/db_password`, bukan dari environment. Secret tetap dapat dibaca siapa pun yang memiliki akses ke penyimpanan Podman user tersebut, jadi batasi akses host dan jalankan layanan secara rootless bila memungkinkan. Hapus secret yang tidak dipakai dengan `podman secret rm`.

## Menjalankan container dengan Quadlet

Di RHEL 9, cara yang disarankan untuk layanan jangka panjang adalah Quadlet: file `.container` di `~/.config/containers/systemd/` untuk layanan user, atau `/etc/containers/systemd/` untuk layanan sistem. Quadlet menghasilkan unit systemd secara otomatis.

```ini
# ~/.config/containers/systemd/web.container
[Unit]
Description=Web container

[Container]
Image=docker.io/library/nginx:stable
ContainerName=web
PublishPort=8080:80
Volume=/srv/webdata:/usr/share/nginx/html:Z

[Service]
Restart=always

[Install]
WantedBy=default.target
```

Aktifkan dan periksa:

```bash
systemctl --user daemon-reload
systemctl --user start web.service
systemctl --user status web.service
journalctl --user -u web.service
loginctl enable-linger "$USER"
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl --user status web.service
● web.service - Web container
     Loaded: loaded (/home/andi/.config/containers/systemd/web.container; generated)
     Active: active (running) since Mon 2026-12-21 08:20:11 UTC; 5s ago
   Main PID: 18432 (conmon)
$ loginctl show-user "$USER" -p Linger
Linger=yes
```

Unit hasil Quadlet berstatus `generated`, jadi tidak perlu `systemctl --user enable`; bagian `[Install]` dengan `WantedBy=default.target` membuatnya aktif saat boot. `loginctl enable-linger` membuat layanan user tetap berjalan tanpa login dan menyala saat boot. Jika mengubah file `.container`, jalankan `systemctl --user daemon-reload` lalu `systemctl --user restart web.service`. Untuk layanan sistem, gunakan `systemctl` tanpa `--user`.

## Checklist

- [ ] Perintah `start`, `stop`, `restart`, `rm`, dan `--rm` dipahami.
- [ ] Data aplikasi disimpan di volume bernama atau bind mount berlabel `:Z`.
- [ ] Kredensial memakai `podman secret`, bukan `-e` atau argumen perintah.
- [ ] Layanan jangka panjang dikelola Quadlet dan log dibaca lewat journal.
- [ ] Linger aktif untuk layanan user agar menyala setelah reboot.

Pelajaran terkait: [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), [Guided Exercise: Siklus Hidup Container](/system-administration/226-guided-exercise-siklus-hidup-container), dan [Lab: Menjalankan Container](/system-administration/227-lab-menjalankan-container).
