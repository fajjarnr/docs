# Pengenalan Container

Container mengemas aplikasi beserta dependensinya dalam satu image dan menjalankannya sebagai proses terisolasi di atas kernel host. Di RHEL 9 alat utamanya adalah Podman, yang berjalan tanpa daemon dan mendukung mode rootless. Pelajaran ini membahas konsep dasar, perbedaan dengan VM, dan istilah yang dipakai sepanjang bab.

## Container dan virtual machine

VM menjalankan sistem operasi lengkap di atas hypervisor, sehingga memiliki kernel sendiri. Container berbagi kernel host dan mengisolasi proses dengan namespace serta membatasi resource dengan cgroup. Akibatnya container lebih ringan, cepat dinyalakan, dan padat secara resource, tetapi tidak dapat memakai kernel atau sistem operasi yang berbeda dari host.

Gunakan container untuk layanan stateless atau aplikasi yang sudah dikemas sebagai image. Gunakan VM saat butuh isolasi kernel penuh, sistem operasi lain, atau komponen yang memerlukan hak istimewa tingkat kernel.

## Image, container, dan registry

Image adalah paket read-only berisi filesystem aplikasi, metadata, dan perintah default. Container adalah instance yang berjalan dari image dengan lapisan writable tambahan. Image disimpan dan dibagikan melalui registry, misalnya `registry.redhat.io`, `registry.access.redhat.com`, `docker.io`, atau `quay.io`.

Nama image lengkap (fully qualified image name) memuat registry, namespace, nama image, dan tag atau digest:

```text
registry.access.redhat.com/ubi9/ubi-minimal:latest
docker.io/library/nginx:stable
```

Jika registry tidak ditulis, Podman mencari short name sesuai daftar di `/etc/containers/registries.conf`. Di lingkungan produksi, tulis nama lengkap agar image yang dipakai pasti dan tidak bergantung pada urutan pencarian.

## Podman, daemonless, dan rootless

Podman menjalankan container sebagai proses biasa tanpa daemon pusat. Perintah `podman` mirip dengan Docker, tetapi tidak membutuhkan layanan latar yang selalu aktif. Mode rootless memungkinkan user biasa menjalankan container tanpa hak root di host:

```bash
podman --version
podman info --format '{{.Host.Security.Rootless}}'
podman info --format '{{.Store.GraphRoot}}'
podman images
```

Contoh output (nilai dapat berbeda):

```text
$ podman --version
podman version 4.9.4-rhel
$ podman info --format '{{.Host.Security.Rootless}}'
true
$ podman info --format '{{.Store.GraphRoot}}'
/home/andi/.local/share/containers/storage
```

Mode rootful (`sudo podman`) menyimpan image dan container di `/var/lib/containers/storage`, terpisah dari penyimpanan rootless. Image yang ditarik sebagai user biasa tidak terlihat oleh root, dan sebaliknya. Pilih mode yang konsisten untuk layanan Anda.

> [!NOTE]
> Podman membutuhkan rentang UID/GID di `/etc/subuid` dan `/etc/subgid` untuk rootless. Pada RHEL 9, user yang dibuat lewat `useradd` atau installer biasanya sudah mendapat rentang ini.

## Kapan container dipakai

Pola umum di RHEL 9: menjalankan layanan web, basis data, atau aplikasi internal sebagai container rootless yang dikelola systemd dengan Quadlet. Container memudahkan pembaruan image dan isolasi dependensi, tetapi data tetap harus disimpan di volume host dan akses jaringan diatur lewat firewalld.

Batasan yang perlu diingat: container rootless tidak dapat mempublikasikan port di bawah 1024 secara default, data di dalam container hilang saat container dihapus, dan image pihak ketiga perlu diperiksa asal serta isinya sebelum dijalankan.

## Checklist

- [ ] Perbedaan container dan VM dipahami beserta kapan masing-masing dipakai.
- [ ] Nama image lengkap (registry, namespace, image, tag) dipahami.
- [ ] `podman info` menunjukkan mode rootless dan lokasi penyimpanan.
- [ ] Pemisahan penyimpanan rootless dan rootful dipahami.
- [ ] Data penting direncanakan untuk disimpan di volume host, bukan di layer container.

Pelajaran terkait: [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), [Registry Image Container](/system-administration/223-registry-image-container), dan [Guided Exercise: Membuat Container](/system-administration/222-guided-exercise-membuat-container).
