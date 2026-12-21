# Guided Exercise: Membuat Container

Latihan ini menjalankan container web sebagai user biasa, memeriksa status, log, port, dan perintah di dalam container, lalu membersihkan semuanya. Tujuannya melatih mode rootless dan alur pemeriksaan dasar.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menjalankan container dengan `podman run`, membaca statusnya, dan menghapusnya tanpa meninggalkan sisa. Dasar opsi `podman run` ada di [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman).

Gunakan VM RHEL 9 dengan user biasa yang bisa `sudo` dan Podman terpasang. Jangan jalankan langkah sebagai root, karena tujuannya melatih mode rootless.

```bash
rpm -q podman
podman info --format '{{.Host.Security.Rootless}}'
ss -ltn '( sport = :8080 )'
```

Hasil `Rootless` harus `true`. Bila `false`, Anda kemungkinan login sebagai root. Port 8080 juga harus bebas.

## Langkah 1: Jalankan container

```bash
podman run -d --name web-latihan -p 127.0.0.1:8080:80 docker.io/library/nginx:stable
podman ps
```

Nama registry lengkap menghindari prompt short-name. `-p 127.0.0.1:8080:80` hanya mempublikasikan port ke loopback host, cukup untuk latihan.

## Langkah 2: Uji akses dan periksa status

```bash
curl -sI http://127.0.0.1:8080
podman inspect web-latihan --format '{{.State.Status}}'
podman port web-latihan
podman logs --tail 5 web-latihan
podman exec web-latihan cat /etc/nginx/conf.d/default.conf
```

Contoh output (nilai dapat berbeda):

```text
$ podman inspect web-latihan --format '{{.State.Status}}'
running
$ podman port web-latihan
80/tcp -> 127.0.0.1:8080
$ curl -sI http://127.0.0.1:8080 | head -n 1
HTTP/1.1 200 OK
```

## Langkah 3: Hentikan dan hapus

```bash
podman stop web-latihan
podman rm web-latihan
podman ps -a
ss -ltn '( sport = :8080 )'
```

Setelah `rm`, `podman ps -a` tidak lagi menampilkan container dan port 8080 bebas. Image masih tersimpan; hapus hanya bila tidak dipakai latihan lain:

```bash
podman rmi docker.io/library/nginx:stable
```

> [!CAUTION]
> `podman rm` dan `podman rmi` menghapus container beserta layer writable dan image secara permanen. Pastikan nama container dan tag image benar sebelum menjalankan.

## Kriteria verifikasi

- Container berjalan dengan `Rootless` bernilai `true`.
- `curl` ke `127.0.0.1:8080` mengembalikan status `200 OK`.
- `podman inspect` menunjukkan status `running` dan `podman port` menunjukkan pemetaan yang benar.
- Log dan `exec` berhasil dibaca.
- Setelah `rm`, tidak ada container tersisa dan port 8080 bebas.

## Pembersihan dan pemulihan

Latihan ini tidak mengubah konfigurasi host. Jika ada container yang tertinggal, hentikan dan hapus dengan `podman stop <nama>` lalu `podman rm <nama>`. Hapus image hanya jika tidak dipakai lab lain.

Pelajaran terkait: [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), dan [Registry Image Container](/system-administration/223-registry-image-container).
