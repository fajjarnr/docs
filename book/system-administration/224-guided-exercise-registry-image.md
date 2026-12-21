# Guided Exercise: Registry Image

Latihan ini mengonfigurasi registry lokal, mencari dan memeriksa image, menariknya ke penyimpanan pengguna, menjalankan container di latar belakang, lalu menghapus container dan image. Di akhir ada variasi pembacaan digest dan pembuatan tag alias memakai image publik.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mengatur registry untuk nama pendek, masuk ke registry, memilih image dengan nama lengkap, memverifikasi digest dan arsitektur, serta menghapus image dengan aman. Dasar registry ada di [Registry Image Container](/system-administration/223-registry-image-container). Ganti alamat `registry.lab.example.com` dengan registry yang bisa Anda jangkau bila nama itu tidak tersedia.

Gunakan VM RHEL 9 sebagai `student`. Pasang metapaket alat container bila belum ada:

```bash
sudo dnf install container-tools
rpm -q podman skopeo
podman images
```

Catat image yang sudah ada agar pembersihan tidak menghapus image milik latihan lain.

## Langkah 1: Konfigurasi registry lokal

Buat direktori konfigurasi pengguna dan berkas `registries.conf` yang menjadikan registry latihan sebagai pencarian utama:

```bash
mkdir -p ~/.config/containers
tee ~/.config/containers/registries.conf > /dev/null <<'EOF'
unqualified-search-registries = ['registry.lab.example.com']
[[registry]]
location = "registry.lab.example.com"
insecure = true
blocked = false
EOF
podman info
```

Keluaran `podman info` memuat entri registry dengan `Blocked: false`, `Insecure: true`, `Location: registry.lab.example.com`, `MirrorByDigestOnly: false`, `Mirrors: null`, `Prefix: registry.lab.example.com`, dan daftar search yang sama. Nilai `insecure = true` hanya untuk registry latihan yang memakai sertifikat tidak dipercaya.

Masuk ke registry dengan akun latihan:

```bash
podman login registry.lab.example.com
```

## Langkah 2: Cari, periksa, dan tarik image

Cari image yang tersedia, lalu periksa image Python sebelum menariknya:

```bash
podman search registry.lab.example.com/
skopeo inspect docker://registry.lab.example.com/ubi9/python-312
podman pull registry.lab.example.com/ubi9/python-312
podman images
```

Keluaran `skopeo inspect` berisi deskripsi yang menyebut Python 3.12 di dalam container sebagai dasar untuk membangun dan menjalankan berbagai aplikasi serta framework. Sementara itu, `podman images` memperlihatkan repositori `registry.lab.example.com/ubi9/python-312`, tag `latest`, IMAGE ID, dan ukuran yang bisa mencapai sekitar 1 GB.

Jalankan container di latar belakang dengan perintah yang menjaga proses tetap hidup:

```bash
podman run -d --name python312 \
  registry.lab.example.com/ubi9/python-312 sleep infinity
podman ps
```

Baris status menunjukkan container `python312` aktif dengan perintah `sleep infinity`.

## Langkah 3: Hapus container dan image

```bash
podman stop python312
podman rm python312
podman rmi registry.lab.example.com/ubi9/python-312:latest
```

Keluaran penghapusan image menampilkan `Untagged:` diikuti `Deleted:` dan digest image. Periksa `podman ps -a` dan `podman images` untuk memastikan tidak ada sisa latihan.

## Langkah 4: Variasi image publik

Sebagai latihan tambahan, periksa image UBI langsung dari registry publik tanpa menariknya ke penyimpanan lokal:

```bash
skopeo inspect docker://registry.access.redhat.com/ubi9/ubi-minimal:latest \
  --format '{{.Name}} {{.Digest}} {{.Architecture}}'
podman pull registry.access.redhat.com/ubi9/ubi-minimal:latest
podman images --digests
podman inspect registry.access.redhat.com/ubi9/ubi-minimal:latest \
  --format '{{.Architecture}} {{.Digest}}'
```

Pastikan arsitektur sesuai host, misalnya `amd64` atau `arm64`. Beri tag alias dan jalankan perintah singkat:

```bash
podman tag registry.access.redhat.com/ubi9/ubi-minimal:latest localhost/ubi9:latihan
podman images | grep ubi9
podman run --rm localhost/ubi9:latihan sh -c 'echo halo dari UBI; id'
```

```text
halo dari UBI
uid=0(root) gid=0(root) groups=0(root)
```

Proses berjalan sebagai root di dalam container. Untuk aplikasi nyata, tentukan `USER` non-root di Containerfile.

## Kriteria verifikasi

- `registries.conf` memuat registry latihan sebagai search registry dan `podman info` menampilkan entri tersebut.
- Login ke registry latihan berhasil.
- `skopeo inspect` menampilkan deskripsi image Python 3.12 dan `podman images` memuat image yang ditarik.
- `podman ps` menampilkan container `python312` dengan perintah `sleep infinity`.
- `podman stop`, `podman rm`, dan `podman rmi` berhasil tanpa sisa container atau image latihan.
- `skopeo inspect` pada image publik menampilkan nama, digest, dan arsitektur.
- Tag `localhost/ubi9:latihan` muncul sebelum dihapus, dan `podman run --rm` mencetak `halo dari UBI`.

Gunakan daftar Kriteria verifikasi di atas untuk menilai hasil sendiri, lalu perbaiki bagian yang belum memenuhi.

## Pembersihan dan pemulihan

Hapus tag dan image yang masih tersisa, lalu keluar dari registry:

```bash
podman rmi localhost/ubi9:latihan
podman rmi registry.access.redhat.com/ubi9/ubi-minimal:latest
podman logout registry.lab.example.com
podman images
```

> [!CAUTION]
> `podman rmi` menghapus image secara permanen dan gagal bila image masih dipakai container. Periksa `podman ps -a` sebelum menghapus, dan jangan menghapus image yang dipakai latihan lain.

Latihan ini hanya mengubah penyimpanan image pengguna. Jika container tertinggal, hapus dengan `podman rm`. Kembalikan `~/.config/containers/registries.conf` ke kondisi awal bila dipakai untuk latihan lain; tidak ada pembersihan lain yang diperlukan.

Pelajaran terkait: [Registry Image Container](/system-administration/223-registry-image-container), [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), dan [Guided Exercise: Membuat Container](/system-administration/222-guided-exercise-membuat-container).
