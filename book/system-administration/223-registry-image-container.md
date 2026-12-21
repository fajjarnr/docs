# Registry Image Container

Registry menyimpan image container agar dapat dibagikan secara terkendali. Podman menarik image dari registry dengan `podman pull`, atau otomatis saat `podman run` memakai image yang belum tersedia lokal. Contoh registry yang umum dipakai antara lain Quay.io, Red Hat Registry, Docker Hub, dan Amazon ECR.

```bash
podman pull registry.redhat.io/ubi9/ubi:9.1
```

Bagian `registry.redhat.io` pada nama menentukan bahwa image berasal dari Red Hat Registry.

## Dua registry Red Hat dan katalog

Red Hat mendistribusikan image lewat dua registry:

- `registry.access.redhat.com` tidak memerlukan autentikasi.
- `registry.redhat.io` memerlukan autentikasi.

Keduanya dapat dicari lewat satu alat, Red Hat Ecosystem Catalog di `https://catalog.redhat.com/`. Halaman eksplorasi container ada di `https://catalog.redhat.com/software/containers/explore`. Rincian sebuah image memuat Containerfile yang dipakai, paket yang terpasang, hasil pemindaian keamanan, dan pilihan tag untuk mengubah versi.

Beberapa image yang sering dipakai:

| Image | Isi | Keterangan |
| --- | --- | --- |
| `registry.access.redhat.com/ubi9` | Universal Base Image versi 9 | Image dasar berbasis RHEL 9 untuk membangun image lain. |
| `registry.access.redhat.com/ubi9/python-312` | Python 3.12 | Image UBI dengan runtime Python 3.12. |
| `registry.access.redhat.com/ubi9/nodejs-18` | Node.js 18 | Image UBI dengan runtime Node.js 18. |
| `registry.access.redhat.com/ubi9/go-toolset` | Go Toolset | Image UBI dengan runtime Go; versinya bergantung pada tag. |

Universal Base Image adalah image enterprise yang sesuai OCI dan menyediakan lapisan sistem operasi dasar bagi aplikasi yang dikontainerkan. UBI memuat sebagian komponen RHEL, dapat pula menyediakan runtime bahasa siap pakai, bebas didistribusikan, dan dapat dipakai di platform maupun registry Red Hat dan non-Red Hat. Langganan Red Hat tidak diperlukan untuk memakai atau membagikan image berbasis UBI, tetapi dukungan penuh hanya diberikan bila container di-deploy ke platform Red Hat seperti RHOCP atau RHEL.

Red Hat Registry hanya menyimpan image dari Red Hat dan penyedia tersertifikasi. Untuk image buatan sendiri, Quay.io menyediakan repositori publik gratis dan repositori privat bagi pelanggan berbayar. Instansi Quay juga dapat dipasang di dalam infrastruktur sendiri. Login ke Quay.io dapat memakai akun pengembang Red Hat.

## Anatomi nama image

Nama `registry.access.redhat.com/ubi9/nodejs-18:latest` terdiri dari:

- Registry URL: `registry.access.redhat.com`
- User atau organisasi: `ubi9`
- Repository image: `nodejs-18`
- Tag image: `latest`

Pengembang boleh memakai nama pendek tanpa registry, misalnya `ubi9/nodejs-18:latest`, maka Podman mencari registry sesuai berkas `/etc/containers/registries.conf` secara berurutan:

```text
unqualified-search-registries = ['registry.redhat.io', 'docker.io']
```

Dengan konfigurasi itu, Red Hat Registry dicari lebih dulu, lalu Docker Hub. Sebuah registry juga dapat diblokir:

```text
[[registry]]
location="docker.io"
blocked=true
```

Pada sistem yang tidak memuat berkas tersebut, misalnya Microsoft Windows, jalankan `podman machine ssh` untuk masuk ke VM Linux tempat container dijalankan dan periksa konfigurasi di sana.

Red Hat menganjurkan nama image yang selalu lengkap. Tanpa itu, `rhel9/rhel-guest-image:9.4` dapat berubah menjadi image `docker.io/library/rhel9/rhel:9:4` yang belum tentu didukung atau bahkan berbahaya.

## Autentikasi registry

Registry seperti `registry.redhat.io` menolak penarikan tanpa login. Bila image yang sama tersedia di registry publik, alternatifnya adalah memakai `registry.access.redhat.com`. Untuk registry yang memang memerlukan autentikasi:

```bash
podman login registry.redhat.io
podman pull registry.redhat.io/rhel9/nginx-120
podman logout registry.redhat.io
```

Kata sandi tidak ditampilkan ketika diketik, tetapi setiap tombol tetap dibaca; tekan Enter setelah kata sandi lengkap. Kredensial disimpan di `${XDG_RUNTIME_DIR}/containers/auth.json`, yaitu direktori khusus pengguna saat ini, dalam format base64:

```text
{
	"auths": {
		"registry.redhat.io": {
			"auth": "dXNlcjpodW50ZXIy"
		}
	}
}
```

Nilai itu dapat diterjemahkan dengan `echo -n dXNlcjpodW50ZXIy | base64 -d` menjadi `user:hunter2`. Skopeo memakai berkas `auth.json` yang sama. Jangan menyalin isi berkas ini ke laporan, repositori, atau image.

> [!WARNING]
> File `auth.json` memuat token atau kredensial registry. Batasi aksesnya dan keluar dengan `podman logout` setelah kredensial tidak lagi dipakai. Untuk otomasi, gunakan `--password-stdin` agar kata sandi tidak masuk riwayat shell.

## Memeriksa image dengan Skopeo

Skopeo adalah alat baris perintah untuk bekerja dengan image container tanpa memakai penyimpanan lokal. Fungsinya antara lain memeriksa image jarak jauh, menyalin image antarregistry, menandatangani image dengan kunci OpenPGP, dan mengubah format, misalnya dari Docker ke OCI. Format alamatnya adalah `transport:image`, seperti `docker://remote_image`, `dir:path`, atau `oci:path:tag`.

```bash
skopeo inspect docker://registry.access.redhat.com/ubi9/nodejs-18
skopeo copy docker://registry.access.redhat.com/ubi9/nodejs-18 docker://quay.io/myuser/nodejs-18
skopeo copy docker://registry.access.redhat.com/ubi9/nodejs-18 dir:/var/lib/images/nodejs-18
```

`skopeo inspect` menampilkan metadata seperti Name, Digest, dan RepoTags. `skopeo copy` dapat menyalin antarregistry atau mengunduh image ke direktori lokal, berguna untuk lingkungan tanpa internet. Tambahkan `--config` untuk membaca metadata seperti `Env`, `Cmd`, dan `User` sebelum memakai image pihak ketiga.

Digest SHA-256 mengidentifikasi isi image secara tetap. Tag seperti `latest` dapat berubah, sedangkan digest tidak:

```bash
podman images --digests
podman inspect registry.access.redhat.com/ubi9/ubi-minimal \
  --format '{{.Architecture}} {{.Digest}}'
```

```text
$ podman images --digests
REPOSITORY                                    TAG      DIGEST             IMAGE ID       CREATED       SIZE
registry.access.redhat.com/ubi9/ubi-minimal   latest   sha256:8f1e...     9a1c7e3b2f10   2 weeks ago   120 MB
$ podman inspect registry.access.redhat.com/ubi9/ubi-minimal --format '{{.Architecture}} {{.Digest}}'
amd64 sha256:8f1e...
```

## Tag, build, dan pembersihan

`podman tag` memberi nama alias pada image yang sudah ada:

```bash
podman tag registry.access.redhat.com/ubi9/ubi-minimal:latest localhost/ubi9:base
```

Untuk membuat image sendiri, tulis Containerfile lalu bangun dengan `podman build`:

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

Gunakan tag versi yang jelas, bukan hanya `latest`, jangan menaruh rahasia di Containerfile atau lapisan image, dan jalankan proses sebagai user non-root bila aplikasi memungkinkan. Untuk registry lokal di lab, image dapat didorong dengan `podman push <image-lokal> <registry-lokal>/<nama>:<tag>` setelah login.

```bash
podman rmi localhost/ubi9:base
podman image prune
```

`podman rmi` hanya berhasil bila tidak ada container yang memakai image itu, sedangkan `podman image prune` menghapus image tanpa tag yang tidak terpakai.

## Checklist

- [ ] Nama image ditulis lengkap atau short-name policy dipahami.
- [ ] Login registry memakai `podman login` dan kredensial tidak bocor.
- [ ] Digest dan arsitektur image diperiksa sebelum dipakai.
- [ ] Image lokal memakai tag versi yang jelas dan proses non-root.
- [ ] Image yang tidak terpakai dibersihkan dengan hati-hati.

## Referensi

Man page `skopeo`(1) dan `skopeo-copy`(1).

Pelajaran terkait: [Pengenalan Container](/system-administration/219-pengenalan-container), [Guided Exercise: Registry Image](/system-administration/224-guided-exercise-registry-image), dan [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman).
