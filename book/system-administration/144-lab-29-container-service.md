# Lab 29: Container Layanan dengan systemd

## Skenario

Tim Anda membutuhkan layanan web container yang tetap menyala setelah server reboot, tanpa ada yang login lebih dulu. Gunakan Podman rootless, Quadlet, dan systemd user. Layanan bernama `webapp.service` harus menyajikan halaman dari `/srv/webapp` pada port 8080 dan menulis log ke journal.

## Tujuan dan kriteria keberhasilan

- Quadlet berada di `~/.config/containers/systemd/webapp.container` dan memakai image nginx atau image lokal hasil pelajaran sebelumnya.
- Container mempublikasikan port 8080, memasang `/srv/webapp` ke `/usr/share/nginx/html` dengan `:Z`, dan diberi nama `webapp`.
- `systemctl --user is-active webapp.service` bernilai `active`; `curl http://127.0.0.1:8080` menampilkan konten dari `/srv/webapp`.
- `systemctl --user cat webapp.service` memperlihatkan unit hasil generator Quadlet dengan `Restart=always`.
- `loginctl show-user "$USER" -p Linger` bernilai `Linger=yes`.
- Setelah `podman kill webapp`, layanan kembali aktif dalam beberapa detik dan `curl` berhasil lagi.
- Setelah VM di-reboot, layanan aktif tanpa ada yang menjalankan start manual.
- `journalctl --user -u webapp.service -n 30 --no-pager` menampilkan log layanan.
- Semua artefak lab dapat dihapus tanpa sisa container, port, atau unit.

## Sumber daya dan peringatan

Siapkan VM lab RHEL 9 dengan user biasa bersudo, Podman terpasang, dan akses ke image nginx atau image lokal. Buat snapshot sebelum reboot pengujian. Dasar Quadlet dan linger ada di [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container); latihan container manual ada di [Guided Exercise 29: Menjalankan Container](/system-administration/143-guided-exercise-29-podman).

> [!WARNING]
> Anda akan me-reboot VM dan mengubah unit systemd user. Lakukan hanya di VM lab yang bisa dipulihkan lewat snapshot atau konsol, dan pastikan akses konsol tersedia sebelum reboot. Linger membuat layanan user tetap berjalan setelah logout dan saat boot; aktifkan hanya untuk lab ini dan catat kondisi awalnya agar bisa dikembalikan.

## Tugas

1. Buat `/srv/webapp` dan satu halaman `index.html` berisi identitas tim Anda. Pastikan direktori dimiliki user Anda karena layanan berjalan rootless.
2. Tulis file Quadlet `webapp.container` dengan bagian `[Unit]`, `[Container]`, `[Service]`, dan `[Install]`. Isi minimal: `Image=`, `ContainerName=webapp`, `PublishPort=8080:80`, `Volume=/srv/webapp:/usr/share/nginx/html:Z`, `Restart=always`, dan `WantedBy=default.target`. Ingat bahwa `Restart=always` adalah direktif systemd, bukan direktif Podman.
3. Aktifkan linger untuk user Anda, muat ulang unit, lalu start layanan. Jika `systemctl --user enable` tidak diperlukan pada versi Podman Anda, jelaskan mengapa `[Install]` sudah cukup dan buktikan dengan status setelah reboot.
4. Verifikasi konten lewat `curl`, port dengan `ss -ltn`, dan label `/srv/webapp` dengan `ls -Zd`. Catat outputnya.
5. Uji pemulihan: jalankan `podman kill webapp`, tunggu beberapa detik, lalu periksa status layanan dan `curl`. Lanjutkan dengan `sudo reboot` dan login kembali.
6. Tanpa start manual, buktikan layanan aktif dan halaman dapat diakses. Simpan output `loginctl show-user`, `systemctl --user status`, dan `journalctl --user` ke `~/bukti-29.txt`.
7. Lakukan pembersihan total: hentikan dan nonaktifkan layanan, hapus file Quadlet, muat ulang daemon systemd user, lalu pastikan tidak ada container tersisa, port 8080 bebas, dan unit tidak lagi muncul. Hapus image hanya jika tidak dipakai lab lain, dan kembalikan linger ke kondisi awal bila Anda mengaktifkannya khusus untuk lab ini.

## Verifikasi, petunjuk, dan pembersihan

**Kriteria verifikasi:** layanan aktif dan menyajikan konten dari `/srv/webapp` setelah reboot tanpa login; restart otomatis terbukti setelah `podman kill`; log terbaca lewat journal user; volume memakai `:Z` tanpa error SELinux; pembersihan menyisakan `podman ps -a` kosong dan port 8080 tertutup.

**Petunjuk:** jika `systemctl --user` melaporkan gagal terhubung ke bus, Anda kemungkinan berada di shell root atau hasil `sudo su`. Login langsung sebagai user tersebut, lalu periksa `echo "$XDG_RUNTIME_DIR"`; nilainya harus `/run/user/<uid>`. Jika unit tidak muncul setelah `daemon-reload`, periksa lokasi dan ekstensi file: harus `~/.config/containers/systemd/webapp.container`. Baca error generator dengan `systemctl --user status webapp.service` dan `journalctl --user -u webapp.service -p err`. Bila container tidak menyala setelah reboot, periksa `Linger=yes`, bagian `[Install]`, dan image yang sudah ada secara lokal sehingga tidak bergantung pada jaringan saat boot. Hindari port di bawah 1024 pada layanan rootless.

Contoh output verifikasi (nilai dapat berbeda):

```text
$ systemctl --user is-active webapp.service
active

$ loginctl show-user "$USER" -p Linger
Linger=yes

$ journalctl --user -u webapp.service -n 3 --no-pager
Dec 21 09:05:14 lab01 systemd[1234]: Started Webapp container.
Dec 21 09:05:16 lab01 podman[5678]: 2026/12/21 09:05:16 [notice] 1#1: start worker processes
Dec 21 09:05:20 lab01 podman[5678]: 10.0.2.15 - - [21/Dec/2026:09:05:20 +0000] "GET / HTTP/1.1" 200 84 "-" "curl/7.76.1"

$ curl -sI http://127.0.0.1:8080
HTTP/1.1 200 OK
Server: nginx/1.26.2
Content-Type: text/html
```

> [!TIP]
> Pastikan `/srv/webapp` dimiliki user yang menjalankan layanan, lalu verifikasi labelnya dengan `ls -Zd /srv/webapp`. Bila label bukan `container_file_t`, periksa kembali opsi `:Z` di `Volume=` dan jalankan ulang layanan. Panduan SELinux volume ada di [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman).

**Tugas lanjutan:** tambahkan batas memori 128 MB pada container dan buktikan nilainya lewat `podman inspect webapp --format '{{.HostConfig.Memory}}'`. Lalu buktikan file di `/srv/webapp` tidak hilang setelah `podman rm -f webapp` dan start ulang layanan.

> [!CAUTION]
> Saat pembersihan, `podman rm -f webapp` dan `podman rmi` menghapus container dan image secara permanen. Pastikan file Quadlet sudah dihapus dan `systemctl --user daemon-reload` dijalankan agar unit tidak membuat container lagi. Hapus image hanya bila tidak dipakai lab lain, dan kembalikan linger hanya bila sebelumnya memang aktif.

Skenario ini diulang dalam konteks lebih besar di [Review 2: Instalasi, Container, dan Kesiapan](/system-administration/146-review-2-instalasi-dan-container) dan [Lab 30: Skenario Server Produksi](/system-administration/149-lab-30-skenario-produksi).

Pelajaran terkait: [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container), [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman), dan [Guided Exercise 29: Menjalankan Container](/system-administration/143-guided-exercise-29-podman).
