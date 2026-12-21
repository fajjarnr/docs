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

## Pembersihan yang aman

Hentikan dan hapus container, lalu putuskan apakah volume masih diperlukan:

```bash
podman stop web
podman rm web
podman volume rm dbdata
podman network rm appnet
podman system df
```

Container yang berhenti tetap menyimpan nama, layer, dan volume sampai dihapus. `podman image prune` membersihkan image tak terpakai. Jangan menjalankan `podman system prune -a` atau `podman system reset` tanpa memastikan data lain tidak dibutuhkan; keduanya menghapus volume dan image secara permanen.

- [ ] Container biasa berjalan rootless; rootful hanya bila diperlukan.
- [ ] Container aplikasi berada di jaringan khusus dan saling terhubung lewat nama.
- [ ] Bind mount memakai `:Z` atau `:z`; volume bernama dipahami.
- [ ] Port yang dipublikasikan terbatas dan firewalld hanya membuka yang perlu.
- [ ] Resource container dibatasi dan dibersihkan dengan benar.
