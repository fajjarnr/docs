# Jaringan, Volume, dan Keamanan Podman

Menjalankan container di lab cukup mudah; menjalankannya aman dan bisa diakses dengan benar butuh pemahaman tentang mode rootless, jaringan, volume, label SELinux, dan batas resource. Contoh memakai RHEL 9.

## Rootless dan rootful

Pada mode rootless, Podman berjalan sebagai user biasa dan memakai user namespace serta penyimpanan di home:

```bash
podman info --format '{{.Host.Security.Rootless}}'
podman info --format '{{.Store.GraphRoot}}'
cat /etc/subuid
podman unshare cat /proc/self/uid_map
```

Hasilnya `true` dengan GraphRoot di `~/.local/share/containers/storage`. Podman rootful (`sudo podman`) memakai `/var/lib/containers/storage` dan daftar image terpisah; image yang ditarik sebagai user tidak terlihat oleh root. User biasa membutuhkan rentang UID/GID di `/etc/subuid` dan `/etc/subgid`. Rootless tidak bisa mempublikasikan port di bawah 1024 secara default; pilih port tinggi seperti 8080 atau letakkan reverse proxy di depan.

Contoh output (nilai dapat berbeda):

```text
$ podman info --format '{{.Host.Security.Rootless}}'
true

$ podman info --format '{{.Store.GraphRoot}}'
/home/andi/.local/share/containers/storage
```

> [!WARNING]
> Image dan container rootful serta rootless disimpan di penyimpanan terpisah. Image yang ditarik dengan `podman pull` sebagai user tidak terlihat oleh `sudo podman`, dan sebaliknya. Pilih mode yang konsisten untuk layanan Anda; jangan mencampur keduanya tanpa alasan.

## Jaringan dan DNS container

Container di jaringan yang sama dapat saling menemukan lewat nama container atau alias. Buat jaringan khusus untuk aplikasi multi-container:

```bash
podman network create appnet
podman run -d --name db --network appnet postgres:15
podman run -d --name api --network appnet --network-alias api -p 127.0.0.1:8080:8080 localapp:1.0
podman network inspect appnet
```

Aplikasi `api` dapat menghubungi `db:5432` memakai nama container. Alias berguna bila nama di aplikasi harus stabil meski nama container berubah. Opsi `-p 127.0.0.1:8080:8080` membatasi publikasi ke loopback host, pilihan aman bila akses luar ditangani reverse proxy. Untuk klien di jaringan lain, publikasikan ke antarmuka yang benar dan buka port di firewalld, misalnya `sudo firewall-cmd --permanent --add-port=8080/tcp`. Periksa pemetaan dengan `podman port api`.

## Volume, bind mount, dan label SELinux

Data container hilang saat container dihapus. Volume bernama cocok untuk data aplikasi yang tidak perlu disentuh langsung:

```bash
podman volume create dbdata
podman run -d --name db --network appnet -v dbdata:/var/lib/postgresql/data postgres:15
podman volume ls
podman volume inspect dbdata
```

Volume bernama diurus Podman sehingga tidak perlu opsi SELinux. Untuk bind mount, label harus disesuaikan agar proses di container boleh mengakses path host:

```bash
sudo mkdir -p /srv/app
sudo chown "$USER" /srv/app
podman run --rm -v /srv/app:/data:Z registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'echo halo > /data/coba.txt'
ls -Zd /srv/app
```

`:Z` memberi label privat `container_file_t` dengan kategori MCS untuk container itu; `:z` memberi label bersama untuk beberapa container. Di SELinux enforcing, bind mount tanpa `:Z` biasanya berakhir `Permission denied`. Untuk proses container yang berjalan sebagai UID non-root, misalnya 1001, sesuaikan kepemilikan dari sisi host dengan `podman unshare chown -R 1001:1001 /srv/app`. Jangan mematikan SELinux atau memakai `chcon` sebagai pengganti `:Z`.

Contoh output `ls -Zd /srv/app` (nilai dapat berbeda):

```text
unconfined_u:object_r:container_file_t:s0:c123,c456 /srv/app
```

> [!WARNING]
> `:Z` me-relabel path host untuk satu container dan bisa membuat proses host lain kehilangan akses ke path tersebut. Gunakan `:Z` hanya untuk direktori khusus container, `:z` hanya bila beberapa container memang berbagi data, dan jangan pernah memakai `:Z` pada `/srv`, home directory, atau direktori sistem.

## Inspeksi, log, dan batas resource

Periksa status container sebelum menebak:

```bash
podman ps -a
podman inspect web --format '{{.State.Status}} {{.State.Pid}}'
podman logs --tail 50 -f web
podman top web
podman stats --no-stream
podman run -d --name terbatas --memory=256m --cpus=0.5 --pids-limit=100 nginx
```

`podman logs` menampilkan stdout dan stderr proses utama; `podman exec` dipakai untuk masuk ke container yang berjalan. Batas resource bekerja dengan cgroup v2, default di RHEL 9 (`stat -fc %T /sys/fs/cgroup` menunjukkan `cgroup2fs`). Tanpa batas, satu container dapat menghabiskan memori atau CPU host.

Contoh output `podman inspect` (nilai dapat berbeda):

```text
$ podman inspect web --format '{{.State.Status}} {{.State.Pid}}'
running 18342

$ podman inspect web --format '{{.HostConfig.Memory}} {{.HostConfig.NanoCpus}}'
268435456 500000000
```

Contoh output `podman logs --tail 3 web` (nilai dapat berbeda):

```text
10.0.2.15 - - [21/Dec/2026:08:30:44 +0000] "GET / HTTP/1.1" 200 612 "-" "curl/7.61.1"
10.0.2.15 - - [21/Dec/2026:08:31:02 +0000] "GET /index.html HTTP/1.1" 200 612 "-" "curl/7.61.1"
```

Contoh output `podman stats --no-stream` (nilai dapat berbeda):

```text
ID            NAME  CPU %   MEM USAGE / LIMIT   MEM %   NET IO      BLOCK IO   PIDS
3c9f1b2a7d10  web   0.02%   4.512MB / 512MB     0.88%   1.2kB / 0B  0B / 0B    3
```

> [!TIP]
> Gunakan `podman inspect` dengan format Go template untuk memeriksa satu nilai tanpa membaca seluruh JSON. Untuk melihat semua container yang berhenti, termasuk yang tidak punya nama jelas, jalankan `podman ps -a`. Dasar siklus hidup container ada di [Podman Dasar dan Image](/system-administration/140-podman-dasar-dan-image) dan pengelolaan layanan di [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container).

## Mengelola rahasia dengan podman secret

Jangan menaruh password, token, atau kunci API di Containerfile, variabel lingkungan `-e`, atau argumen `podman run` yang tercatat di riwayat shell. `podman secret` menyimpan kredensial di penyimpanan Podman dan memasangkannya sebagai file sementara di `/run/secrets/<nama>` di dalam container:

```bash
printf 'password-db-lab' | podman secret create db_password -
podman secret ls
podman run -d --name dbclient --secret db_password registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'test -s /run/secrets/db_password && sleep 3600'
podman secret inspect db_password
podman secret rm db_password
```

Contoh output (nilai dapat berbeda):

```text
$ podman secret ls
ID                         NAME         DRIVER    CREATED         UPDATED
3f9c2a1b8d7e6f5c           db_password  file      12 seconds ago  12 seconds ago
```

Pada Quadlet, tambahkan `Secret=db_password` di bagian `[Container]`. Container membaca nilai dari `/run/secrets/db_password`, bukan dari environment yang bisa terlihat lewat `podman inspect`. Siapa pun yang bisa menjalankan container atau membaca penyimpanan Podman di host tetap dapat mengakses rahasia itu, jadi batasi akses host, jalankan aplikasi secara rootless bila memungkinkan, dan hapus secret yang tidak dipakai dengan `podman secret rm`. Jangan menganggap secret sebagai pengganti enkripsi volume atau kontrol akses host.

## Pembersihan yang aman

Hentikan dan hapus container, lalu putuskan apakah volume masih diperlukan:

```bash
podman stop web
podman rm web
podman volume rm dbdata
podman network rm appnet
podman system df
```

Container yang berhenti tetap menyimpan nama, layer, dan volume sampai dihapus. `podman image prune` membersihkan image tak terpakai.

> [!CAUTION]
> `podman system prune -a`, `podman volume rm`, dan `podman system reset` menghapus data secara permanen, termasuk volume yang masih berisi basis data atau file penting. Pastikan sudah ada backup dan jalankan `podman volume ls` serta `podman system df` sebelum membersihkan. Review keamanan dan storage ada di [Review 2: Keamanan dan Storage](/system-administration/145-review-2-keamanan-dan-storage).

## Checklist

- [ ] Container biasa berjalan rootless; rootful hanya bila diperlukan.
- [ ] Container aplikasi berada di jaringan khusus dan saling terhubung lewat nama.
- [ ] Bind mount memakai `:Z` atau `:z`; volume bernama dipahami.
- [ ] Port yang dipublikasikan terbatas dan firewalld hanya membuka yang perlu.
- [ ] Resource container dibatasi dan dibersihkan dengan benar.

Pelajaran terkait: [Podman Dasar dan Image](/system-administration/140-podman-dasar-dan-image), [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container), dan [Review 2: Keamanan dan Storage](/system-administration/145-review-2-keamanan-dan-storage).
