# Membuat Container dengan Podman

Podman adalah alat open source untuk mengelola container secara lokal. Dengan Podman Anda dapat mencari, menjalankan, membangun, dan menerapkan container serta image OCI. Perintahnya mencakup penarikan image, pembuatan container, pemeriksaan status, dan akses ke proses di dalamnya.

## Podman tanpa daemon

Secara default Podman berjalan tanpa daemon. Daemon adalah proses yang terus aktif dan siap menerima permintaan. Beberapa alat container lain memakai daemon sebagai perantara, yang menimbulkan satu titik kegagalan dan berpotensi memerlukan hak elevated. Podman berinteraksi langsung dengan container, image, dan registry tanpa perantara semacam itu.

Podman tersedia sebagai command-line interface untuk beberapa sistem operasi. Selain CLI, tersedia RESTful API untuk otomasi dan aplikasi Podman Desktop untuk lingkungan grafis. Versi yang terpasang dapat diperiksa dengan:

```bash
podman -v
```

## Menarik dan menampilkan image

Sebelum aplikasi dijalankan di dalam container, image harus tersedia. Podman menarik image dari registry dengan `podman pull`:

```bash
podman pull registry.redhat.io/rhel9/rhel-guest-image:9.4
```

```text
Trying to pull registry.redhat.io/rhel9/rhel-guest-image:9.4...
Getting image source signatures
Writing manifest to image destination
Storing signatures
b85986059f7663c1b89431f74cdcb783f6540823e4b85c334d271f2f2d8e06d6
```

Image dirujuk dalam bentuk `NAME:VERSION`. Setelah ditarik, image tersimpan lokal dan dapat dilihat:

```bash
podman images
```

```text
REPOSITORY                                TAG         IMAGE ID      CREATED       SIZE
registry.redhat.io/rhel9/rhel-guest-image 9.4         52617ef413bd  2 weeks ago   216 MB
```

Image dapat ada tanpa container, tetapi container bergantung pada image karena image menjadi dasar lingkungan runtime tempat aplikasi dijalankan. Bila `podman run` memakai image yang belum tersimpan lokal, Podman menariknya lebih dulu dari registry, sehingga menjalankan `pull` terlebih dahulu tidak wajib.

## Menjalankan dan melihat container

Image RHEL di atas menerima perintah Bash sebagai argumen. Perintah dijalankan di dalam container, lalu hasilnya dikembalikan ke terminal:

```bash
podman run registry.redhat.io/rhel9/rhel-guest-image:9.4 echo 'Red Hat'
```

```text
Red Hat
```

Setelah perintah selesai, container berhenti karena tidak ada proses lain yang menjalankannya. `podman ps` hanya menampilkan container yang masih berjalan, sehingga header saja yang muncul. Informasi yang tampil secara default meliputi ID container, nama image, perintah yang dijalankan, waktu pembuatan, status, port yang diekspos, dan nama container.

Menghentikan container tidak sama dengan menghapusnya. Tambahkan `--all` untuk melihat container yang sudah berhenti:

```bash
podman ps --all
```

```text
CONTAINER ID  IMAGE                                             COMMAND       CREATED       STATUS                   PORTS       NAMES
20236410bcef  registry.redhat.io/rhel9/rhel-guest-image:9.4      echo Red Hat  1 second ago  Exited (0) 1 second ago              hungry_mclaren
```

Nama seperti `hungry_mclaren` dibuat Podman secara acak bila Anda tidak memberi nama. Nama yang unik memudahkan identifikasi saat mengelola siklus hidup container. Tambahkan `--name` saat membuat container, dan `--rm` bila container ingin dihapus otomatis setelah keluar:

```bash
podman run --name podman_rhel9 registry.redhat.io/rhel9/rhel-guest-image:9.4 echo 'Red Hat'
podman run --rm registry.redhat.io/rhel9/rhel-guest-image:9.4 echo 'Red Hat'
```

Podman mengenali container lewat UUID pendek 12 karakter alfanumerik, seperti `20236410bcef`, maupun UUID panjang 64 karakter. UUID panjang dapat dibaca lewat keluaran JSON:

```bash
podman ps --all --format=json
```

Informasi container juga dapat diambil sebagai JSON atau Go template.

## Membuka port dan latar belakang

Aplikasi seperti web server dan basis data berjalan terus menunggu koneksi. Opsi `-p` memetakan port mesin lokal ke port di dalam container, sehingga traffic ke port lokal diteruskan ke aplikasi:

```bash
podman run -p 8080:8080 registry.access.redhat.com/ubi9/httpd-24:latest
```

Server dapat dicapai di `localhost:8080`. Agar terminal tidak terblokir, tambahkan `-d` agar container berjalan di latar belakang:

```bash
podman run -d -p 8080:8080 registry.access.redhat.com/ubi9/httpd-24:latest
```

Contoh lain memakai nginx dengan publikasi yang dibatasi ke loopback:

```bash
podman run -d --name web -p 127.0.0.1:8080:80 docker.io/library/nginx:stable
podman ps
podman ps -a
```

```text
$ podman ps
CONTAINER ID  IMAGE                            COMMAND               CREATED         STATUS         PORTS                    NAMES
3c9f1b2a7d10  docker.io/library/nginx:stable   nginx -g daemon off;  2 minutes ago   Up 2 minutes   127.0.0.1:8080->80/tcp   web
```

Ringkasan opsi yang sering dipakai:

- `-d`: menjalankan container di latar belakang.
- `--name`: memberi nama container yang unik.
- `-p 8080:80`: memetakan port 80 container ke port 8080 host. Awalan alamat host seperti `127.0.0.1:8080:80` membatasi publikasi ke loopback.
- `-v`: memasang volume atau direktori host. Sufiks `:Z` mengatur label SELinux privat untuk bind mount.
- `-e KEY=value`: meneruskan variabel lingkungan.
- `--rm`: menghapus container otomatis setelah berhenti.
- `-it`: membuka shell interaktif, misalnya `podman run -it --rm registry.access.redhat.com/ubi9/ubi-minimal /bin/sh`.

Pada mode rootless, port host di bawah 1024 tidak dapat dipublikasikan secara default. Gunakan port tinggi seperti 8080 atau letakkan reverse proxy di host.

## Variabel lingkungan

Variabel lingkungan ditetapkan di luar program oleh sistem operasi atau lingkungan tempat aplikasi berjalan, lalu dibaca aplikasi saat runtime. Cara ini aman untuk menyuntikkan konfigurasi yang berbeda tiap lingkungan, misalnya hostname basis data `database.local`, `database.stage`, atau `database.test`.

```bash
podman run -e NAME='Red Hat' \
  registry.redhat.io/rhel9/rhel-guest-image:9.4 printenv NAME
```

```text
Red Hat
```

Beberapa variabel dapat diberikan sekaligus dengan mengulang `-e`, lalu dibaca dengan `printenv`.

## Memeriksa container yang berjalan

`podman ps` hanya menampilkan container yang berjalan; `podman ps -a` menampilkan semuanya, termasuk yang sudah berhenti:

```bash
podman logs --tail 20 web
podman exec web cat /etc/nginx/conf.d/default.conf
podman inspect web --format '{{.State.Status}} {{.State.Pid}}'
podman port web
podman stats --no-stream
```

```text
$ podman port web
80/tcp -> 127.0.0.1:8080
$ podman inspect web --format '{{.State.Status}} {{.State.Pid}}'
running 18342
```

`podman logs` menampilkan stdout dan stderr proses utama dan sangat membantu saat aplikasi gagal start. `podman exec` menjalankan perintah di dalam container yang sedang berjalan; tambahkan `-it` untuk shell interaktif. `podman inspect` membaca konfigurasi lengkap dalam bentuk JSON.

## Menghentikan dan menghapus

```bash
podman stop web
podman start web
podman rm web
```

Container yang berhenti tetap menyimpan nama dan lapisan writable sampai dihapus dengan `podman rm`. Data yang ditulis di dalam container ikut hilang saat penghapusan, kecuali disimpan di volume atau bind mount host.

> [!CAUTION]
> `podman rm` menghapus container beserta lapisan writable-nya secara permanen. Pastikan data penting sudah berada di volume atau bind mount host sebelum menjalankannya.

Jika `podman run` gagal karena nama sudah dipakai, periksa `podman ps -a` dan hapus container lama atau pilih nama lain. Jika port sudah terpakai, cek dengan `ss -ltnp '( sport = :8080 )'` lalu ganti port host. Jika aplikasi langsung berhenti, baca `podman logs <nama>` sebelum mengubah konfigurasi. Untuk bind mount di SELinux enforcing, tambahkan `:Z` pada jalur khusus container.

## Podman Desktop

Podman Desktop adalah antarmuka grafis untuk mengelola container di lingkungan lokal. Secara default memakai mesin Podman, tetapi juga mendukung mesin lain seperti Docker. Dashboard menampilkan keadaan mesin dan dapat memberi peringatan bila mesin belum terpasang atau kompatibilitas Docker belum lengkap. Dari bagian Containers, Anda dapat membuat, menampilkan, dan menjalankan container; dari bagian Images, Anda dapat menarik image dan membuat container darinya.

Podman Desktop melengkapi CLI, bukan menggantikannya. Perintah lanjutan tetap memerlukan CLI. Aplikasi ini modular dan dapat diperluas, misalnya dengan ekstensi Red Hat OpenShift untuk menerapkan container ke RHOCP. Podman Desktop tersedia untuk Linux, macOS, dan Windows, serta dapat diunduh gratis dari [redhat.com](https://www.redhat.com/en/topics/containers/what-is-podman-desktop), meskipun tidak disertakan dalam RHEL.

## Checklist

- [ ] Image dijalankan dengan nama lengkap dan opsi `-p` yang eksplisit.
- [ ] Container berjalan di latar belakang dan terlihat di `podman ps`.
- [ ] Log dan `podman inspect` dibaca saat ada masalah.
- [ ] Port host yang dipakai tidak bentrok dan tidak membuka lebih dari yang perlu.
- [ ] Container dihentikan dan dihapus dengan rapi setelah selesai.

Pelajaran terkait: [Pengenalan Container](/system-administration/219-pengenalan-container), [Guided Exercise: Membuat Container](/system-administration/222-guided-exercise-membuat-container), dan [Registry Image Container](/system-administration/223-registry-image-container).
