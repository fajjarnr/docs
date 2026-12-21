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

Siapkan VM lab RHEL 9 dengan user biasa bersudo, Podman terpasang, dan akses ke image nginx atau image lokal. Buat snapshot sebelum reboot pengujian. **PERINGATAN:** Anda akan me-reboot VM dan mengubah unit systemd user. Lakukan hanya di VM lab yang bisa dipulihkan lewat snapshot atau konsol, dan pastikan akses konsol tersedia sebelum reboot.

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

**Tugas lanjutan:** tambahkan batas memori 128 MB pada container dan buktikan nilainya lewat `podman inspect webapp --format '{{.HostConfig.Memory}}'`. Lalu buktikan file di `/srv/webapp` tidak hilang setelah `podman rm -f webapp` dan start ulang layanan.
