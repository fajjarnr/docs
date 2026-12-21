# Podman Dasar dan Image

Container mengemas aplikasi beserta dependensinya dalam satu image, lalu menjalankannya sebagai proses terisolasi. Di RHEL 9 alat utamanya adalah Podman, yang berjalan tanpa daemon dan mendukung mode rootless. Pelajaran ini membahas perbedaan container dengan VM, cara menarik image, siklus hidup container, serta port dan volume.

## Container, VM, dan Podman rootless

VM menjalankan sistem operasi lengkap di atas hypervisor, sementara container berbagi kernel host dan mengisolasi proses dengan namespace serta cgroup. Container lebih ringan dan cepat dinyalakan, tetapi tidak bisa memakai kernel berbeda dari host. Gunakan container untuk layanan stateless atau aplikasi yang sudah dikemas jadi image, dan VM saat butuh isolasi kernel penuh atau sistem operasi lain.

Podman tidak memerlukan daemon. Rootless berarti user biasa bisa menjalankan container tanpa hak root di host:

```bash
podman info
podman version
cat /etc/containers/registries.conf
```

## Menarik image dan login registry

Image ditarik dari registry. Untuk registry yang butuh autentikasi, login dulu:

```bash
podman login registry.redhat.io
podman logout registry.redhat.io
```

Kredensial disimpan di `$XDG_RUNTIME_DIR/containers/auth.json`. Jangan menaruh password di skrip atau riwayat shell. Untuk registry publik, login mungkin tidak diperlukan.

## Siklus hidup container

Perintah dasar Podman mirip Docker, tetapi tanpa daemon:

```bash
podman pull registry.access.redhat.com/ubi9/ubi-minimal
podman images
podman run -d --name web -p 8080:80 nginx
podman ps
podman ps -a
podman logs -f web
podman exec -it web /bin/sh
podman stop web
podman rm web
podman rmi nginx
```

`podman run -d` menjalankan di latar. `-p 8080:80` memetakan port 80 di container ke port 8080 di host. Pada rootless, port di bawah 1024 memerlukan penyesuaian `net.ipv4.ip_unprivileged_port_start` atau opsi lain. `podman ps -a` menampilkan container yang sudah berhenti. `podman logs` dan `podman exec` adalah alat utama saat aplikasi di dalam container bermasalah. Container yang berhenti masih menyimpan data di layernya sampai `podman rm`.

Contoh output `podman images` (nilai dapat berbeda):

```text
REPOSITORY                                    TAG        IMAGE ID       CREATED       SIZE
registry.access.redhat.com/ubi9/ubi-minimal   latest     9a1c7e3b2f10   2 weeks ago   120 MB
docker.io/library/nginx                       latest     7b2d9f4c1a35   5 days ago    192 MB
```

Contoh output `podman ps` (nilai dapat berbeda):

```text
CONTAINER ID  IMAGE                           COMMAND               CREATED         STATUS         PORTS                 NAMES
3c9f1b2a7d10  docker.io/library/nginx:latest  nginx -g daemon off;  2 minutes ago   Up 2 minutes   0.0.0.0:8080->80/tcp  web
```

Contoh output `podman logs web` (nilai dapat berbeda):

```text
/docker-entrypoint.sh: Configuration complete; ready for start up
2026/12/21 08:15:02 [notice] 1#1: start worker processes
127.0.0.1 - - [21/Dec/2026:08:15:10 +0000] "GET / HTTP/1.1" 200 615 "-" "curl/7.76.1"
```

Container yang dijalankan manual tidak dikelola systemd. Setelah sesi berakhir atau VM reboot, container berhenti dan tidak otomatis menyala lagi. Untuk layanan jangka panjang, bungkus container sebagai unit Quadlet seperti dijelaskan di [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container).

```mermaid
flowchart LR
    IMG[Image] --> CTR[Container]
    CTR --> VOL[Volume]
    CTR --> NET[Network]
    CTR --> QDL[Quadlet]
    QDL --> SVC[systemd user]
```

> [!CAUTION]
> `podman rm` menghapus container beserta layer writable-nya secara permanen. `podman rmi` menghapus image dan hanya berhasil bila tidak ada container yang masih memakainya. Pastikan data penting sudah berada di volume atau bind mount host sebelum menjalankan keduanya.

## Port dan volume dengan label SELinux

Data di dalam container hilang saat container dihapus. Untuk menyimpan data di host, gunakan volume. Detail volume, jaringan, dan batas resource dibahas di [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman).

```bash
mkdir -p /srv/webdata
podman run -d --name web -p 8080:80 \
  -v /srv/webdata:/usr/share/nginx/html:Z \
  nginx
```

Opsi `:Z` meminta Podman memberi label SELinux privat pada path host yang di-mount. Tanpa label yang benar, SELinux enforcing akan menolak akses container ke file host. `:z` membuat label bersama untuk beberapa container. Gunakan `:Z` untuk data satu container dan `:z` hanya bila berbagi memang diinginkan. Opsi `-e KEY=value` meneruskan variabel lingkungan, misalnya kredensial basis data dari file alih-alih ditulis di perintah.

> [!WARNING]
> `:Z` me-relabel seluruh isi path host menjadi milik satu container. Jangan pakai `:Z` pada direktori bersama, home directory, atau path yang dibaca layanan host lain. Jangan pula mematikan SELinux sebagai jalan pintas; perbaiki label dengan `:Z`, `:z`, atau `semanage fcontext` lalu `restorecon`.

## Checklist

- [ ] Container berjalan rootless bila memungkinkan.
- [ ] Port dipetakan secara eksplisit dan tidak membuka lebih dari yang perlu.
- [ ] Volume host memakai label `:Z` atau `:z` yang sesuai.
- [ ] Container dihentikan dan dihapus dengan rapi agar layer tidak menumpuk.
- [ ] Kredensial registry tidak ditulis di skrip atau riwayat shell.

Pelajaran terkait: [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container), [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman), dan [Guided Exercise 29: Menjalankan Container](/system-administration/143-guided-exercise-29-podman).
