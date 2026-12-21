# Ringkasan

Bab ini menutup rangkaian container dari pengertian dasar sampai layanan yang hidup terus setelah reboot. Yang perlu dibawa pulang bukan sekadar daftar perintah, melainkan gambaran tentang apa yang sebenarnya terjadi ketika image ditarik, container dijalankan, data ditulis, dan proses diserahkan ke systemd.

## Inti pengertian

Container adalah proses yang dibungkus bersama seluruh dependensi runtime yang dibutuhkannya. Ia berbagi kernel host dengan container lain, sehingga jauh lebih ringan daripada mesin virtual. Analoginya bukan mesin yang dinyalakan, melainkan proses yang diberi lingkungan sendiri.

Podman adalah container engine yang disediakan RHEL dan bekerja tanpa daemon pusat (daemonless). Podman menjalankan serta mengelola instance container dan image langsung pada satu host. Dengan Podman Anda dapat mencari, menjalankan, membangun, dan menerapkan container serta image OCI (Open Container Initiative). Hypervisor menyediakan virtualisasi bagi mesin virtual; peran yang sama bagi container dimainkan oleh container engine seperti Podman.

Registry berfungsi sebagai gudang image. Registry menyimpannya agar bisa dibagikan secara terkendali, baik dengan nama lengkap maupun setelah proses autentikasi. Container bersifat sementara secara bawaan: ketika container dihapus, engine membuang layer writable-nya bersama data yang ditulis di sana. Itu sebabnya data perlu ditempatkan di volume atau bind mount, dan kredensial perlu disimpan sebagai secret.

## Perintah yang paling sering dipakai

- `podman run -d --name web -p 127.0.0.1:8080:80 <image-lengkap>` membuat container detached dengan pemetaan port.
- `podman ps`, `podman logs`, `podman exec`, `podman inspect`, dan `podman port` menjawab pertanyaan tentang container yang berjalan maupun yang sudah berhenti.
- `podman inspect --format='{{.State.Status}}' web` mengambil satu field dari keluaran JSON yang panjang.
- `podman stop` mengirim `SIGTERM`, `podman kill` mengirim `SIGKILL`, `podman pause` mengirim `SIGSTOP`, dan `podman rm` membuang container.
- Nama image lengkap berbentuk `registry/namespace/image:tag`. `podman login` membuka akses ke registry, dan `skopeo inspect` menampilkan digest image.
- `-v nama:/path` memasang volume bernama, sedangkan `-v /host:/path:Z` memasang direktori host dengan label SELinux yang benar.
- `printf '%s' '<nilai>' | podman secret create nama -` menyimpan kredensial yang kemudian dibaca dari `/run/secrets/<nama>`.
- File `.container` di `~/.config/containers/systemd/` dibaca Quadlet menjadi unit systemd. Setelah itu jalankan `systemctl --user daemon-reload`, `start`, dan `loginctl enable-linger "$USER"`.

Pengguna biasa memang boleh membuat file unit systemd untuk mengelola container rootless miliknya. Dengan linger aktif, unit tersebut menyala saat sistem boot dan tidak bergantung pada sesi login.

## Checklist

- [ ] Saya dapat menjelaskan container sebagai proses terbungkus dan membedakannya dari mesin virtual.
- [ ] Saya tahu peran registry, container engine, dan image OCI.
- [ ] Saya dapat menjalankan container rootless dengan nama image lengkap dan memverifikasi digest.
- [ ] Saya dapat memeriksa status, log, dan field tertentu dari container.
- [ ] Saya dapat menyimpan data di volume atau bind mount berlabel serta kredensial di `podman secret`.
- [ ] Saya dapat mengelola siklus hidup container sampai penghapusannya.
- [ ] Saya dapat membuat layanan container persisten dengan unit systemd atau Quadlet dan memverifikasinya setelah reboot.

Pelajaran terkait: [Pengenalan Container](/system-administration/219-pengenalan-container), [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), dan [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).
