# Guided Exercise: Membuat Container

Latihan ini menarik image dari registry, menjalankan perintah singkat di dalam container, mencoba variabel lingkungan, lalu menjalankan server Apache baik di latar depan maupun latar belakang. Anda juga akan melihat image dan container lewat Podman Desktop, lalu membersihkan semuanya.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menarik image, menjalankan container dengan `podman run`, membaca statusnya, dan menghapusnya tanpa meninggalkan sisa. Dasar opsi `podman run` ada di [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman). Ganti alamat `registry.lab.example.com` dengan registry yang bisa Anda jangkau bila nama itu tidak tersedia.

Gunakan VM RHEL 9 dengan user biasa yang bisa `sudo` dan Podman terpasang. Kecuali ada instruksi lain, jalankan langkah sebagai user biasa agar mode rootless terlatih:

```bash
rpm -q podman
podman info --format '{{.Host.Security.Rootless}}'
ss -ltn '( sport = :8080 )'
```

Hasil `Rootless` harus `true`, dan port 8080 harus bebas.

## Langkah 1: Masuk registry dan tarik image

Masuk ke registry latihan, lalu tarik image UBI:

```bash
podman login registry.lab.example.com --tls-verify=false
podman pull registry.lab.example.com/ubi9/ubi --tls-verify=false
podman images
```

Keluaran yang wajar memuat langkah `Getting image source signatures`, `Copying blob`, `Writing manifest to image destination`, dan digest panjang di akhir. `podman images` lalu menampilkan repository `registry.lab.example.com/ubi9/ubi`, tag `latest`, IMAGE ID, waktu pembuatan, dan ukuran. Opsi `--tls-verify=false` hanya dipakai karena registry latihan memakai sertifikat yang tidak dipercaya.

Jalankan container yang hanya mencetak teks lalu berhenti:

```bash
podman run --rm registry.lab.example.com/ubi9/ubi echo 'Hello Red Hat'
podman ps
```

Hasilnya `Hello Red Hat`, dan `podman ps` kembali hanya menampilkan header karena container sudah berhenti dan dihapus otomatis oleh `--rm`.

## Langkah 2: Variabel lingkungan

Gunakan `-e` untuk memasukkan nilai, lalu `printenv` untuk membacanya di dalam container:

```bash
podman run --rm -e GREET=Hello -e NAME='Red Hat' \
  registry.lab.example.com/ubi9/ubi printenv GREET NAME
```

```text
Hello
Red Hat
```

Periksa lagi bahwa tidak ada container yang tertinggal dengan `podman ps`.

## Langkah 3: Menjalankan server Apache

Tarik image httpd dari registry, lalu jalankan di latar depan dengan pemetaan port 8080:

```bash
podman pull registry.lab.example.com/rhel9/httpd-24 --tls-verify=false
podman run --rm -p 8080:8080 registry.lab.example.com/rhel9/httpd-24
```

Saat container berjalan, terminal menampilkan antara lain `sourcing 10-set-mpm.sh`, pembuatan pasangan kunci SSL, dan pesan `Apache/2.4.57 (Red Hat Enterprise Linux) configured -- resuming normal operations`. Prosesnya tidak berhenti dan log terus muncul di terminal. Buka `http://localhost:8080` di browser untuk memastikan server HTTP menjawab di port 8080.

Kembali ke terminal dan tekan Ctrl + C. Log akan menampilkan `caught SIGTERM, shutting down`. Jalankan ulang container di latar belakang dengan `-d`:

```bash
podman run --rm -d -p 8080:8080 registry.lab.example.com/rhel9/httpd-24
podman ps
```

Baris `podman ps` menunjukkan container aktif dengan port `0.0.0.0:8080->8080/tcp` dan nama yang dibuat Podman, misalnya `charming_tharp`.

## Langkah 4: Podman Desktop

Buka Podman Desktop dari Activities di pojok kiri atas. Pilih Containers pada panel navigasi; daftar harus memuat container Apache yang sedang berjalan. Pilih Images untuk melihat image `ubi9/ubi` dan `rhel9/httpd-24`.

Untuk membuat container lain lewat grafis, klik panah di samping image `rhel9/httpd-24`, lalu isi:

- Container name: `desktop-test`
- Local port for 8080/tcp: `8090`
- Local port for 8443/tcp: `8443`

Setelah tombol Start Container ditekan, abaikan peringatan SELinux di bagian atas. Pastikan `desktop-test` berstatus running, lalu buka menu elipsis di sisi kanannya, pilih Open Browser, dan setujui dialog konfirmasi. Browser harus dapat menampilkan `http://localhost:8090`. Terakhir, hapus container lewat ikon Delete Container dan tutup Podman Desktop.

## Langkah 5: Uji rootless dengan nginx

Sebagai variasi, jalankan container web dengan nama tetap dan publikasi hanya ke loopback:

```bash
podman run -d --name web-latihan -p 127.0.0.1:8080:80 docker.io/library/nginx:stable
curl -sI http://127.0.0.1:8080
podman inspect web-latihan --format '{{.State.Status}}'
podman port web-latihan
podman logs --tail 5 web-latihan
podman exec web-latihan cat /etc/nginx/conf.d/default.conf
```

```text
$ podman inspect web-latihan --format '{{.State.Status}}'
running
$ podman port web-latihan
80/tcp -> 127.0.0.1:8080
$ curl -sI http://127.0.0.1:8080 | head -n 1
HTTP/1.1 200 OK
```

Nama registry lengkap menghindari prompt short-name, dan `-p 127.0.0.1:8080:80` hanya membuka akses loopback.

## Kriteria verifikasi

- `Rootless` bernilai `true` dan container berjalan sebagai user biasa.
- `podman run ... echo 'Hello Red Hat'` mencetak teks tersebut dan tidak menyisakan container.
- `printenv GREET NAME` mencetak `Hello` dan `Red Hat`.
- Server Apache dapat diakses di `localhost:8080`, baik di latar depan maupun latar belakang.
- Podman Desktop menampilkan image dan container, dan `desktop-test` dapat diakses di `localhost:8090`.
- `curl` ke `127.0.0.1:8080` mengembalikan `200 OK`.
- `podman inspect` menunjukkan status `running` dan `podman port` menunjukkan pemetaan yang benar.

## Pembersihan dan pemulihan

Hentikan dan hapus container yang masih ada, lalu hapus image hanya bila tidak dipakai latihan lain:

```bash
podman stop web-latihan
podman rm web-latihan
podman ps --filter ancestor=registry.lab.example.com/rhel9/httpd-24 -q | xargs -r podman stop
podman ps -a --filter ancestor=registry.lab.example.com/rhel9/httpd-24 -q | xargs -r podman rm -f
podman ps -a
ss -ltn '( sport = :8080 )'
podman rmi docker.io/library/nginx:stable
```

> [!CAUTION]
> `podman rm` dan `podman rmi` menghapus container beserta lapisan writable dan image secara permanen. Pastikan nama container dan tag image benar sebelum menjalankan.

Blok tersebut menghentikan container httpd dari Langkah 3 sekaligus menghapus `web-latihan` dan image nginx; tidak ada container maupun image latihan lain yang perlu dibersihkan.

Pelajaran terkait: [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), dan [Registry Image Container](/system-administration/223-registry-image-container).
