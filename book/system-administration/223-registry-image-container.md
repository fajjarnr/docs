# Registry Image Container

Image container disimpan di registry dan diambil dengan `podman pull` atau otomatis saat `podman run`. Pelajaran ini membahas penamaan image, autentikasi registry, inspeksi digest, serta membangun image lokal dengan Containerfile.

## Registry dan nama image lengkap

Registry adalah layanan penyimpanan image. Registry yang umum dipakai di lingkungan RHEL:

- `registry.redhat.io`: image Red Hat yang memerlukan akun Red Hat.
- `registry.access.redhat.com`: image Red Hat publik, misalnya UBI.
- `docker.io`: Docker Hub, dengan namespace seperti `library/nginx`.
- `quay.io`: Quay, populer untuk image komunitas dan proyek.

Nama lengkap berbentuk `registry/namespace/nama:tag`. Contoh:

```bash
podman pull registry.access.redhat.com/ubi9/ubi-minimal:latest
podman pull docker.io/library/nginx:stable
```

Jika registry tidak ditulis, Podman memakai daftar `unqualified-search-registries` di `/etc/containers/registries.conf`. Untuk skrip dan layanan, selalu tulis nama lengkap atau atur `short-name-mode="enforcing"` agar Podman menolak nama singkat. Di RHEL 9, file konfigurasi ini dapat diperiksa dengan:

```bash
cat /etc/containers/registries.conf
cat /etc/containers/registries.conf.d/*.conf 2>/dev/null
```

## Login dan penyimpanan kredensial

Registry berbayar atau privat membutuhkan autentikasi:

```bash
podman login registry.redhat.io
podman logout registry.redhat.io
```

Kredensial disimpan di `$XDG_RUNTIME_DIR/containers/auth.json` untuk user biasa, atau di `/run/containers/<uid>/auth.json` sesuai konfigurasi. Jangan menaruh password di skrip atau riwayat shell; gunakan `--password-stdin` bila perlu otomatis. Untuk registry publik seperti `registry.access.redhat.com`, login tidak diperlukan.

> [!WARNING]
> File `auth.json` memuat token atau password registry. Jangan menyalinnya ke laporan, repositori, atau image container. Keluar dengan `podman logout` setelah selesai bila kredensial tidak lagi dipakai.

## Memeriksa image dan digest

Setiap image memiliki digest SHA-256 yang mengidentifikasi isinya secara tetap. Tag seperti `latest` dapat berubah, sedangkan digest tidak.

```bash
podman images --digests
podman inspect registry.access.redhat.com/ubi9/ubi-minimal \
  --format '{{.Architecture}} {{.Digest}}'
skopeo inspect docker://registry.access.redhat.com/ubi9/ubi-minimal
```

Contoh output (nilai dapat berbeda):

```text
$ podman images --digests
REPOSITORY                                    TAG      DIGEST             IMAGE ID       CREATED       SIZE
registry.access.redhat.com/ubi9/ubi-minimal   latest   sha256:8f1e...     9a1c7e3b2f10   2 weeks ago   120 MB
$ podman inspect registry.access.redhat.com/ubi9/ubi-minimal --format '{{.Architecture}} {{.Digest}}'
amd64 sha256:8f1e...
```

`skopeo inspect` memeriksa image di registry tanpa menariknya ke penyimpanan lokal. `skopeo copy` menyalin image antar registry atau ke direktori lokal, berguna untuk lingkungan tanpa internet:

```bash
skopeo copy \
  docker://registry.access.redhat.com/ubi9/ubi-minimal:latest \
  oci:/srv/images/ubi9:minimal
```

Gunakan `skopeo inspect --config` untuk membaca metadata seperti `Env`, `Cmd`, dan `User` sebelum memakai image pihak ketiga.

## Tag dan membangun image lokal

`podman tag` memberi nama alias pada image yang sudah ada, misalnya untuk menandai versi lokal:

```bash
podman tag registry.access.redhat.com/ubi9/ubi-minimal:latest localhost/ubi9:base
```

Untuk membuat image sendiri, tulis Containerfile dan bangun dengan `podman build`:

```dockerfile
FROM registry.access.redhat.com/ubi9/ubi-minimal:latest
RUN microdnf install -y python3 && microdnf clean all
COPY app.py /opt/app.py
EXPOSE 8080
USER 1001
CMD ["python3", "/opt/app.py"]
```

```bash
podman build -t localhost/localapp:1.0 .
podman images
```

Gunakan tag versi yang jelas, bukan hanya `latest`, dan jangan menaruh rahasia di Containerfile atau layer image. Jalankan proses sebagai user non-root di dalam container bila aplikasi memungkinkan.

## Menghapus image

```bash
podman rmi localhost/ubi9:base
podman image prune
```

`podman rmi` hanya berhasil bila tidak ada container yang memakai image tersebut. `podman image prune` menghapus image tanpa tag yang tidak dipakai. Untuk registry lokal di lab, image dapat didorong dengan `podman push <image-lokal> <registry-lokal>/<nama>:<tag>` setelah login.

## Checklist

- [ ] Nama image ditulis lengkap atau short-name policy dipahami.
- [ ] Login registry memakai `podman login` dan kredensial tidak bocor.
- [ ] Digest dan arsitektur image diperiksa sebelum dipakai.
- [ ] Image lokal memakai tag versi yang jelas dan proses non-root.
- [ ] Image yang tidak terpakai dibersihkan dengan hati-hati.

Pelajaran terkait: [Pengenalan Container](/system-administration/219-pengenalan-container), [Guided Exercise: Registry Image](/system-administration/224-guided-exercise-registry-image), dan [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman).
