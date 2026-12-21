# Guided Exercise 29: Menjalankan Container

## Tujuan dan persiapan

Latihan ini menjalankan container web sebagai user biasa, memeriksa siklus hidupnya, memasang binding direktori host dengan label SELinux, menguji akses lewat port, lalu membersihkan semuanya. Setelah selesai Anda harus bisa membaca status container dari `ps`, `inspect`, `logs`, dan `exec`, serta menjelaskan mengapa data di host tetap ada setelah container dihapus.

Gunakan VM RHEL 9 dengan user biasa yang bisa `sudo` dan Podman terpasang. Jangan jalankan langkah sebagai root, karena tujuannya melatih mode rootless.

```bash
rpm -q podman
podman info --format '{{.Host.Security.Rootless}}'
ss -ltn '( sport = :8080 )'
```

Hasil `Rootless` harus `true`. Bila `false`, kemungkinan Anda login sebagai root; keluar dan masuk sebagai user biasa. Port 8080 juga harus bebas.

## Langkah pengerjaan

### Langkah 1: Siapkan konten host

```bash
mkdir -p ~/web-latihan
echo '<h1>Halo dari container</h1>' > ~/web-latihan/index.html
ls -Z ~/web-latihan/index.html
```

File ini berada di direktori home Anda dan akan dipasang ke container.

### Langkah 2: Tarik image dan jalankan container

```bash
podman pull docker.io/library/nginx:stable
podman run -d --name web-latihan -p 127.0.0.1:8080:80 \
  -v "$HOME/web-latihan:/usr/share/nginx/html:Z" \
  docker.io/library/nginx:stable
```

Nama registry lengkap menghindari prompt short-name. `-p 127.0.0.1:8080:80` hanya mempublikasikan port ke loopback host, cukup untuk latihan. `:Z` meminta Podman melabeli direktori host agar boleh diakses proses container.

### Langkah 3: Periksa container

```bash
podman ps
podman inspect web-latihan --format '{{.State.Status}}'
podman port web-latihan
ls -Zd ~/web-latihan
```

Status harus `running`, port menunjukkan `127.0.0.1:8080 -> 80/tcp`, dan `ls -Zd` menampilkan label `container_file_t` beserta kategori MCS. Jika direktori masih berlabel `user_home_t`, opsi `:Z` kemungkinan tidak terbaca.

### Langkah 4: Uji akses, log, dan exec

```bash
curl -s http://127.0.0.1:8080
podman logs --tail 10 web-latihan
podman exec web-latihan cat /etc/nginx/conf.d/default.conf
```

`curl` harus menampilkan `Halo dari container`. Log nginx mencatat permintaan tersebut. `podman exec` menjalankan perintah di dalam container tanpa membuka shell interaktif; tambahkan `-it` bila perlu `/bin/sh`.

### Langkah 5: Hentikan dan hapus

```bash
podman stop web-latihan
podman rm web-latihan
podman ps -a
ss -ltn '( sport = :8080 )'
ls ~/web-latihan
```

Setelah `rm`, daftar `podman ps -a` kosong dan port 8080 tidak lagi didengarkan. File `~/web-latihan/index.html` tetap ada karena berada di host, bukan di layer container. Image masih tersimpan; hapus dengan `podman rmi nginx:stable` hanya bila tidak dipakai latihan lain.

## Titik pemeriksaan

- [ ] Container berjalan dengan `Rootless` bernilai `true`.
- [ ] `curl` ke port 8080 mengembalikan halaman dari direktori host.
- [ ] `ls -Zd` menunjukkan label `container_file_t`.
- [ ] Log dan `exec` berhasil dibaca.
- [ ] Setelah `rm`, tidak ada container tersisa dan port 8080 bebas.
- [ ] File di host tetap utuh setelah container dihapus.

## Troubleshooting

Jika `curl` menghasilkan `403` atau menampilkan halaman default nginx, periksa path mount dan nama file; direktori harus berisi `index.html` dan dipasang tepat di `/usr/share/nginx/html`. Jika log menunjukkan `Permission denied`, periksa `ls -Zd` dan `sudo ausearch -m avc -ts recent`; pastikan `:Z` ada. Jika `podman run` gagal karena port terpakai, cari prosesnya dengan `ss -ltnp '( sport = :8080 )'` atau ganti port host, misalnya 8081. Jika `curl` dari mesin lain gagal, ingat publikasi `127.0.0.1` memang hanya untuk host; ubah menjadi `-p 8080:80` dan buka port di firewalld bila diperlukan.
