# Podman Dasar dan Image

Container mengemas aplikasi beserta dependensinya dalam satu image, lalu menjalankannya sebagai proses terisolasi. Di RHEL 9 alat utamanya adalah Podman, yang berjalan tanpa daemon dan mendukung mode rootless. Pelajaran ini membahas perbedaan container dengan VM, cara menarik image, siklus hidup container, serta port dan volume.

## Container, VM, dan Podman rootless

VM menjalankan sistem operasi lengkap di atas hypervisor, sementara container berbagi kernel host dan mengisolasi proses dengan namespace serta cgroup. Container lebih ringan dan cepat dinyalakan, tetapi tidak bisa memakai kernel berbeda dari host. Gunakan container untuk layanan stateless atau aplikasi yang sudah dikemas jadi image, dan VM saat butuh isolasi kernel penuh atau sistem operasi lain.

Podman tidak memerlukan daemon. Rootless berarti user biasa bisa menjalankan container tanpa hak root di host:

```bash
podman info
podman version
cat /etc/containers/registries.conf
```

## Menarik image dan login registry

Image ditarik dari registry. Untuk registry yang butuh autentikasi, login dulu:

```bash
podman login registry.redhat.io
podman logout registry.redhat.io
```

Kredensial disimpan di `$XDG_RUNTIME_DIR/containers/auth.json`. Jangan menaruh password di skrip atau riwayat shell. Untuk registry publik, login mungkin tidak diperlukan.

## Siklus hidup container

Perintah dasar Podman mirip Docker, tetapi tanpa daemon:

```bash
podman pull registry.access.redhat.com/ubi9/ubi-minimal
podman images
podman run -d --name web -p 8080:8080 nginx
podman ps
podman ps -a
podman logs -f web
podman exec -it web /bin/sh
podman stop web
podman rm web
podman rmi nginx
```

`podman run -d` menjalankan di latar. `-p 8080:8080` memetakan port host ke port container. Pada rootless, port di bawah 1024 memerlukan penyesuaian `net.ipv4.ip_unprivileged_port_start` atau opsi lain. `podman ps -a` menampilkan container yang sudah berhenti. `podman logs` dan `podman exec` adalah alat utama saat aplikasi di dalam container bermasalah. Container yang berhenti masih menyimpan data di layernya sampai `podman rm`.

## Port dan volume dengan label SELinux

Data di dalam container hilang saat container dihapus. Untuk menyimpan data di host, gunakan volume:

```bash
mkdir -p /srv/webdata
podman run -d --name web -p 8080:8080 \
  -v /srv/webdata:/usr/share/nginx/html:Z \
  nginx
```

Opsi `:Z` meminta Podman memberi label SELinux privat pada path host yang di-mount. Tanpa label yang benar, SELinux enforcing akan menolak akses container ke file host. `:z` membuat label bersama untuk beberapa container. Gunakan `:Z` untuk data satu container dan `:z` hanya bila berbagi memang diinginkan. Opsi `-e KEY=value` meneruskan variabel lingkungan, misalnya kredensial basis data dari file alih-alih ditulis di perintah.

## Checklist

- [ ] Container berjalan rootless bila memungkinkan.
- [ ] Port dipetakan secara eksplisit dan tidak membuka lebih dari yang perlu.
- [ ] Volume host memakai label `:Z` atau `:z` yang sesuai.
- [ ] Container dihentikan dan dihapus dengan rapi agar layer tidak menumpuk.
- [ ] Kredensial registry tidak ditulis di skrip atau riwayat shell.
