# Ringkasan

Bab ini membahas container dari konsep sampai layanan persisten. Anda mempraktikkan Podman rootless, penarikan image dengan nama lengkap, siklus hidup container, volume dan label SELinux, `podman secret`, serta Quadlet untuk layanan systemd.

Perintah dan konsep kunci:

- Container berbagi kernel host dan lebih ringan dari VM; Podman berjalan tanpa daemon dan mendukung mode rootless.
- `podman run -d --name web -p 127.0.0.1:8080:80 <image-lengkap>`, lalu periksa dengan `podman ps`, `logs`, `exec`, `inspect`, dan `port`.
- Registry memakai nama lengkap `registry/namespace/image:tag`; login dengan `podman login` dan periksa digest dengan `skopeo inspect`.
- Data disimpan di volume bernama atau bind mount `:Z`; kredensial memakai `podman secret` dan tersedia di `/run/secrets/<nama>`.
- Layanan jangka panjang dikelola Quadlet di `~/.config/containers/systemd/` dengan `systemctl --user daemon-reload`, `start`, dan `loginctl enable-linger "$USER"`.

## Checklist

- [ ] Saya dapat menjalankan container rootless dan memeriksa statusnya.
- [ ] Saya dapat memakai nama image lengkap dan memverifikasi digest.
- [ ] Saya dapat menyimpan data di volume serta kredensial di `podman secret`.
- [ ] Saya dapat membuat layanan container persisten dengan Quadlet dan memverifikasinya setelah reboot.

Pelajaran terkait: [Pengenalan Container](/system-administration/219-pengenalan-container), [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), dan [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).
