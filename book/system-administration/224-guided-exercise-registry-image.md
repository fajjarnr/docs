# Guided Exercise: Registry Image

Latihan ini memeriksa image di registry, menariknya ke penyimpanan lokal, membaca digest dan arsitektur, membuat tag alias, menjalankan perintah singkat, lalu membersihkan image. Latihan memakai registry publik sehingga tidak membutuhkan akun berbayar.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memilih image dengan nama lengkap, memverifikasi digest dan arsitektur, serta menghapus image dengan aman. Dasar registry ada di [Registry Image Container](/system-administration/223-registry-image-container).

Gunakan VM RHEL 9 dengan Podman dan `skopeo` terpasang:

```bash
rpm -q podman skopeo
podman images
```

Catat image yang sudah ada agar pembersihan tidak menghapus image milik latihan lain.

## Langkah 1: Periksa image di registry

```bash
skopeo inspect docker://registry.access.redhat.com/ubi9/ubi-minimal:latest \
  --format '{{.Name}} {{.Digest}} {{.Architecture}}'
```

Perintah ini membaca metadata langsung dari registry tanpa menarik image. Pastikan arsitektur sesuai host, misalnya `amd64` atau `arm64`.

## Langkah 2: Tarik dan verifikasi

```bash
podman pull registry.access.redhat.com/ubi9/ubi-minimal:latest
podman images --digests
podman inspect registry.access.redhat.com/ubi9/ubi-minimal:latest \
  --format '{{.Architecture}} {{.Digest}}'
```

Contoh output (nilai dapat berbeda):

```text
$ podman images --digests
REPOSITORY                                    TAG      DIGEST            IMAGE ID       CREATED       SIZE
registry.access.redhat.com/ubi9/ubi-minimal   latest   sha256:8f1e...    9a1c7e3b2f10   2 weeks ago   120 MB
$ podman inspect registry.access.redhat.com/ubi9/ubi-minimal:latest --format '{{.Architecture}} {{.Digest}}'
amd64 sha256:8f1e...
```

## Langkah 3: Buat tag dan uji jalan

```bash
podman tag registry.access.redhat.com/ubi9/ubi-minimal:latest localhost/ubi9:latihan
podman images | grep ubi9
podman run --rm localhost/ubi9:latihan sh -c 'echo halo dari UBI; id'
```

Contoh output (nilai dapat berbeda):

```text
halo dari UBI
uid=0(root) gid=0(root) groups=0(root)
```

Proses berjalan sebagai root di dalam container. Untuk aplikasi nyata, tentukan `USER` non-root di Containerfile.

## Langkah 4: Hapus tag dan image

```bash
podman rmi localhost/ubi9:latihan
podman rmi registry.access.redhat.com/ubi9/ubi-minimal:latest
podman images | grep ubi9
```

> [!CAUTION]
> `podman rmi` menghapus image secara permanen dan gagal bila image masih dipakai container. Periksa `podman ps -a` sebelum menghapus, dan jangan menghapus image yang dipakai latihan lain.

## Kriteria verifikasi

- `skopeo inspect` menampilkan nama, digest, dan arsitektur image.
- `podman images --digests` menampilkan image dengan digest yang sama.
- Tag `localhost/ubi9:latihan` muncul sebelum dihapus.
- `podman run --rm` mencetak `halo dari UBI`.
- Setelah pembersihan, tidak ada tag latihan yang tersisa.

## Pembersihan dan pemulihan

Latihan ini hanya menarik dan menghapus image di penyimpanan user. Jika container tertinggal, hapus dengan `podman rm`. Jika ingin memeriksa login registry tanpa menyimpan kredensial, jalankan `podman login registry.redhat.io` lalu segera `podman logout registry.redhat.io`.

Pelajaran terkait: [Registry Image Container](/system-administration/223-registry-image-container), [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), dan [Guided Exercise: Membuat Container](/system-administration/222-guided-exercise-membuat-container).
