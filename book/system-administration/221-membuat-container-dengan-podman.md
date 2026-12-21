# Membuat Container dengan Podman

Container dibuat dengan `podman run` dari sebuah image. Perintah ini menggabungkan penarikan image, pembuatan container, dan menjalankannya. Pelajaran ini membahas opsi yang paling sering dipakai, pemeriksaan status, serta akses ke proses di dalam container.

## Menjalankan container

Gunakan nama image lengkap agar tidak bergantung pada short-name resolution. Contoh menjalankan nginx di latar belakang:

```bash
podman run -d --name web -p 127.0.0.1:8080:80 docker.io/library/nginx:stable
podman ps
podman ps -a
```

Contoh output (nilai dapat berbeda):

```text
$ podman ps
CONTAINER ID  IMAGE                            COMMAND               CREATED         STATUS         PORTS                    NAMES
3c9f1b2a7d10  docker.io/library/nginx:stable   nginx -g daemon off;  2 minutes ago   Up 2 minutes   127.0.0.1:8080->80/tcp   web
```

Opsi penting:

- `-d`: berjalan di latar belakang.
- `--name`: nama container, harus unik di antara container yang ada.
- `-p 8080:80`: memetakan port 80 container ke port 8080 host. Tambahkan alamat host seperti `127.0.0.1:8080:80` untuk membatasi publikasi ke loopback.
- `-v`: memasang volume atau direktori host. Opsi `:Z` mengatur label SELinux privat untuk bind mount.
- `-e KEY=value`: meneruskan variabel lingkungan.
- `--rm`: menghapus container otomatis setelah berhenti.
- `-it`: membuka shell interaktif, misalnya `podman run -it --rm registry.access.redhat.com/ubi9/ubi-minimal /bin/sh`.

Pada mode rootless, port host di bawah 1024 tidak dapat dipublikasikan secara default. Gunakan port tinggi seperti 8080, atau letakkan reverse proxy di host.

## Memeriksa container yang berjalan

`podman ps` hanya menampilkan container yang berjalan; `podman ps -a` menampilkan semua, termasuk yang sudah berhenti.

```bash
podman logs --tail 20 web
podman exec web cat /etc/nginx/conf.d/default.conf
podman inspect web --format '{{.State.Status}} {{.State.Pid}}'
podman port web
podman stats --no-stream
```

Contoh output (nilai dapat berbeda):

```text
$ podman port web
80/tcp -> 127.0.0.1:8080
$ podman inspect web --format '{{.State.Status}} {{.State.Pid}}'
running 18342
```

`podman logs` menampilkan stdout dan stderr proses utama dan berguna saat aplikasi gagal start. `podman exec` menjalankan perintah di dalam container yang sedang berjalan; tambahkan `-it` untuk shell interaktif. `podman inspect` membaca konfigurasi lengkap dalam JSON.

## Menghentikan dan menghapus

```bash
podman stop web
podman start web
podman rm web
```

Container yang berhenti tetap menyimpan nama dan layer writable sampai dihapus dengan `podman rm`. Data yang ditulis di dalam container ikut hilang saat `podman rm` dijalankan, kecuali disimpan di volume atau bind mount host.

> [!CAUTION]
> `podman rm` menghapus container beserta layer writable-nya secara permanen. Pastikan data penting sudah berada di volume atau bind mount host sebelum menjalankannya.

## Pola kesalahan umum

Jika `podman run` gagal karena nama sudah dipakai, periksa `podman ps -a` dan hapus container lama atau pilih nama lain. Jika port sudah terpakai, periksa dengan `ss -ltnp '( sport = :8080 )'` lalu ganti port host. Jika aplikasi langsung berhenti, baca `podman logs <nama>` sebelum mengubah konfigurasi. Untuk bind mount di SELinux enforcing, tambahkan `:Z` pada path khusus container.

## Checklist

- [ ] Image dijalankan dengan nama lengkap dan opsi `-p` yang eksplisit.
- [ ] Container berjalan di latar belakang dan terlihat di `podman ps`.
- [ ] Log dan `podman inspect` dibaca saat ada masalah.
- [ ] Port host yang dipakai tidak bentrok dan tidak membuka lebih dari yang perlu.
- [ ] Container dihentikan dan dihapus dengan rapi setelah selesai.

Pelajaran terkait: [Pengenalan Container](/system-administration/219-pengenalan-container), [Guided Exercise: Membuat Container](/system-administration/222-guided-exercise-membuat-container), dan [Registry Image Container](/system-administration/223-registry-image-container).
