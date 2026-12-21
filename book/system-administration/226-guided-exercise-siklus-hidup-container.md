# Guided Exercise: Siklus Hidup Container

Latihan ini membawa sebuah container web dari kondisi berjalan, dihentikan, dihapus, lalu dihidupkan kembali oleh systemd. Di akhirnya Anda akan membuktikan dua hal sekaligus: data di volume bernama tetap ada walaupun container dibuat ulang, dan layanan user menyala sendiri setelah mesin reboot. Semua perintah dijalankan sebagai pengguna biasa.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat membaca informasi detail container, menghentikan dan memulai ulangnya, menghapusnya, menyiapkan penyimpanan persisten, menaruh kredensial di `podman secret`, serta membuat unit systemd pengelola container. Konsep dasarnya ada di [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).

Siapkan VM RHEL 9 dengan Podman terpasang dan mode rootless. Login ke mesin sebagai pengguna layanan secara langsung. Jangan memakai `su` atau `sudo` untuk membuka sesi pengguna itu, karena sesi systemd user tidak akan terbentuk dengan benar. Ganti alamat `registry.lab.example.com` dengan registry yang bisa Anda jangkau bila nama itu tidak tersedia.

```bash
podman info --format '{{.Host.Security.Rootless}}'
podman volume ls
podman secret ls
```

Pastikan tidak ada volume `latihan-data` dan secret `latihan_secret` yang tertinggal dari latihan sebelumnya.

## Langkah 1: Daftarkan registry dan siapkan konten

Buat direktori konfigurasi registry di home, lalu isi `registries.conf` sehingga image bisa diambil dari registry kelas.

```bash
mkdir -p ~/.config/containers
cat > ~/.config/containers/registries.conf <<'EOF'
unqualified-search-registries = ['registry.lab.example.com']
[[registry]]
location = "registry.lab.example.com"
insecure = true
blocked = false
EOF
podman login registry.lab.example.com
```

Masukkan `admin` sebagai pengguna dan `redhat321` sebagai kata sandi saat diminta. `insecure = true` dipakai karena registry kelas tidak memakai sertifikat yang dipercaya publik; jangan menerapkannya tanpa pertimbangan pada registry produksi.

Konten web ditempatkan di `~/webcontent/html`. Container menjalankan server sebagai pengguna tanpa hak istimewa, sehingga direktori perlu bisa dibaca pengguna lain dan berkasnya perlu izin baca.

```bash
mkdir -p ~/webcontent/html
echo 'Aplikasi Web Tim' > ~/webcontent/html/index.html
podman volume create latihan-data
printf '%s' 'rahasia-lab-123' | podman secret create latihan_secret -
chmod o+rx ~/webcontent/html
chmod o+r ~/webcontent/html/index.html
ls -ld ~/webcontent/html
ls -l ~/webcontent/html/index.html
```

```text
drwxr-xr-x. 2 user user 24 ... webcontent/html/
-rw-r--r--. 1 user user 17 ... webcontent/html/index.html
```

## Langkah 2: Jalankan container dan baca statusnya

Container Apache berjalan di latar belakang. Port 8090 di host diteruskan ke port 8080 di container, direktori `~/webcontent` dipasang ke `/var/www` dengan label `Z`, volume bernama dipasang ke `/data`, dan secret tersedia sebagai berkas di `/run/secrets/latihan_secret`.

```bash
podman run -d --name webapp -p 8090:8080 \
  -v ~/webcontent:/var/www:Z -v latihan-data:/data \
  --secret latihan_secret \
  registry.lab.example.com/rhel9/httpd-24
podman ps
podman exec webapp sh -c 'date -Is > /data/waktu.txt'
podman inspect --format='{{.State.Status}}' webapp
podman inspect --format='{{.State.Running}}' webapp
podman exec webapp cat /data/waktu.txt
podman exec webapp sh -c 'wc -c < /run/secrets/latihan_secret'
curl http://localhost:8090
```

Field `Status` bernilai `running` dan `Running` bernilai `true`. Nilai secret tidak muncul di `podman inspect`, hanya sebagai berkas di dalam container.

```text
$ podman inspect --format='{{.State.Status}}' webapp
running
$ podman inspect --format='{{.State.Running}}' webapp
true
$ curl http://localhost:8090
Aplikasi Web Tim
```

## Langkah 3: Uji henti dan start ulang

Sebelum container diserahkan ke systemd, pastikan siklus hidupnya bekerja manual. Setelah dihentikan, field `Status` berubah menjadi `exited` dan `Running` menjadi `false`. Container tetap terdaftar di `podman ps -a`.

```bash
podman stop webapp
podman inspect --format='{{.State.Status}}' webapp
podman inspect --format='{{.State.Running}}' webapp
podman ps -a
podman restart webapp
podman ps
curl http://localhost:8090
```

`podman restart` menyalakan kembali container yang sudah berhenti. Halaman web harus lagi menampilkan `Aplikasi Web Tim`.

## Langkah 4: Bangun unit systemd

Systemd mengharapkan container belum ada saat unit mulai mengelolanya. Karena itu container `webapp` harus dihentikan dan dihapus terlebih dahulu. Gunakan `--new` agar systemd membuat container setiap service di-start dan menghapusnya setiap service di-stop.

```bash
mkdir -p ~/.config/systemd/user
cd ~/.config/systemd/user
podman generate systemd --new --files --name webapp
podman stop webapp
podman rm webapp
podman ps -a
```

```text
/home/user/.config/systemd/user/container-webapp.service
CONTAINER ID  IMAGE  COMMAND  CREATED  STATUS  PORTS  NAMES
```

Perhatikan `podman ps -a` yang kosong. Tanpa langkah ini, service akan bentrok dengan container lama yang masih memakai nama `webapp`.

## Langkah 5: Aktifkan dan uji service

```bash
systemctl --user daemon-reload
systemctl --user enable --now container-webapp
systemctl --user status container-webapp --no-pager
curl http://localhost:8090
podman ps
```

Perintah `enable` membuat symlink di `default.target.wants`, sehingga service ikut menyala pada sesi user. Catat ID container yang muncul di `podman ps`, lalu uji siklus halamannya:

```bash
systemctl --user stop container-webapp
podman ps -a
systemctl --user start container-webapp
podman ps
podman exec webapp cat /data/waktu.txt
```

Saat service di-stop, container ikut hilang. Saat di-start, container dibuat lagi dengan ID yang berbeda. Berkas `/data/waktu.txt` tetap terbaca dan isinya sama karena berada di volume `latihan-data`, bukan di layer writable container yang dibuang. Di sinilah perbedaan data container dan data volume terlihat langsung.

## Langkah 6: Linger dan reboot

Service user berhenti saat sesi logout kecuali linger diaktifkan. Aktifkan linger, lalu reboot untuk membuktikan bahwa systemd menyalakan container tanpa login manual.

```bash
loginctl enable-linger
loginctl show-user "$USER" | grep Linger
sudo systemctl reboot
```

Setelah mesin kembali, login lagi sebagai pengguna yang sama dan jalankan:

```bash
podman ps
curl http://localhost:8090
systemctl --user is-active container-webapp
```

## Kriteria verifikasi

- Registry terdaftar dan `podman login` berhasil.
- `podman inspect` menampilkan `Status: running` dan `Running: true` sebelum service dibuat.
- `curl http://localhost:8090` menampilkan `Aplikasi Web Tim`, baik sebelum maupun sesudah reboot.
- Setelah `podman stop`, status menjadi `exited` dan `Running` menjadi `false`.
- Unit `container-webapp.service` ada di `~/.config/systemd/user/`, dan `enable --now` membuat symlink di `default.target.wants`.
- Container hilang saat service di-stop dan muncul dengan ID baru saat service di-start.
- `/data/waktu.txt` tetap terbaca dengan isi yang sama setelah container dibuat ulang.
- Secret terasa sebagai `/run/secrets/latihan_secret` dan nilainya tidak muncul di `podman inspect`.
- `Linger=yes` dan container berjalan setelah reboot tanpa perintah start manual.

## Pembersihan dan pemulihan

```bash
systemctl --user stop container-webapp
systemctl --user disable container-webapp
systemctl --user daemon-reload
podman ps -a
podman volume rm latihan-data
podman secret rm latihan_secret
loginctl disable-linger "$USER"
```

Hapus `~/webcontent` dan `~/.config/containers/registries.conf` bila keduanya dibuat hanya untuk latihan ini; tidak ada pembersihan lain yang diperlukan.

> [!CAUTION]
> `podman volume rm` menghapus isi volume secara permanen. Pastikan tidak ada container yang masih memasang `latihan-data` dan berkasnya tidak lagi diperlukan. Kembalikan linger ke kondisi awal bila sebelumnya tidak aktif.

Pelajaran terkait: [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), [Lab: Menjalankan Container](/system-administration/227-lab-menjalankan-container), dan [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman).
