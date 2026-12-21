# Guided Exercise: Siklus Hidup Container

Latihan ini menjalankan container dengan volume bernama dan secret, menghentikan serta menghapus container, lalu membuat ulang container dengan volume yang sama untuk membuktikan data bertahan. Semua langkah dijalankan sebagai user biasa.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memakai volume bernama, menyimpan kredensial dengan `podman secret`, serta memahami perbedaan data container dan data volume. Dasar konsep ada di [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).

Gunakan VM RHEL 9 dengan Podman terpasang dan mode rootless:

```bash
podman info --format '{{.Host.Security.Rootless}}'
podman volume ls
podman secret ls
```

Pastikan tidak ada volume bernama `latihan-data` dan secret `latihan_secret` dari latihan lain.

## Langkah 1: Buat volume dan secret

```bash
podman volume create latihan-data
printf '%s' 'rahasia-lab-123' | podman secret create latihan_secret -
podman volume ls
podman secret ls
```

## Langkah 2: Jalankan container dengan volume dan secret

```bash
podman run -d --name siklus \
  -v latihan-data:/data \
  --secret latihan_secret \
  registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'date -Is > /data/waktu.txt; sleep 3600'
```

Container menulis waktu mulai ke volume dan memakai secret yang tersedia di `/run/secrets/latihan_secret`.

## Langkah 3: Verifikasi data dan secret

```bash
podman exec siklus cat /data/waktu.txt
podman exec siklus sh -c 'wc -c < /run/secrets/latihan_secret'
podman inspect siklus --format '{{.State.Status}}'
```

Contoh output (nilai dapat berbeda):

```text
$ podman exec siklus cat /data/waktu.txt
2026-12-21T08:45:10+00:00
$ podman exec siklus sh -c 'wc -c < /run/secrets/latihan_secret'
16
$ podman inspect siklus --format '{{.State.Status}}'
running
```

Perhatikan bahwa nilai secret tidak muncul di `podman inspect`; nilainya hanya tersedia sebagai file di dalam container.

## Langkah 4: Stop, hapus, dan buat ulang

```bash
podman stop siklus
podman rm siklus
podman ps -a
podman run -d --name siklus2 \
  -v latihan-data:/data \
  --secret latihan_secret \
  registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'sleep 3600'
podman exec siklus2 cat /data/waktu.txt
```

File `/data/waktu.txt` masih ada dan isinya sama karena tersimpan di volume `latihan-data`, bukan di layer container yang dihapus.

## Kriteria verifikasi

- Volume `latihan-data` dan secret `latihan_secret` muncul di daftar.
- File `/data/waktu.txt` terbaca di container pertama dan container kedua dengan isi sama.
- Secret tersedia di `/run/secrets/latihan_secret` dan nilainya tidak tampil di `podman inspect`.
- Setelah `podman rm siklus`, container pertama tidak ada di `podman ps -a`.

## Pembersihan dan pemulihan

```bash
podman stop siklus2
podman rm siklus2
podman volume rm latihan-data
podman secret rm latihan_secret
podman volume ls
podman secret ls
```

> [!CAUTION]
> `podman volume rm` menghapus data volume secara permanen. Pastikan container yang memakai volume sudah dihapus dan data tidak lagi diperlukan.

Pelajaran terkait: [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), [Lab: Menjalankan Container](/system-administration/227-lab-menjalankan-container), dan [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman).
