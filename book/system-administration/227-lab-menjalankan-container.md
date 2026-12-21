# Lab: Menjalankan Container

## Skenario

Tim membutuhkan layanan web container yang tetap hidup setelah server reboot tanpa ada yang login lebih dulu. lain, tim ingin membuktikan bahwa container bisa dibuat dan dibuang oleh systemd, bukan sekadar dijalankan sekali. Gunakan Podman rootless, registry kelas, penyimpanan persisten berlabel, dan systemd user. Layanan bernama `webapp.service` harus menyajikan halaman dari `/srv/webapp` pada port 8080 serta menulis log ke journal.

## Tujuan

- Akun layanan dibuat dan login dilakukan langsung, bukan lewat `su` atau `sudo`.
- Registry kelas terdaftar di `~/.config/containers/registries.conf` dan `podman login` berhasil.
- Konten web memiliki izin yang bisa dibaca proses non-privileged di dalam container.
- Container sementara berjalan detached dengan port 8080 yang diteruskan ke port 8080 container dan bind mount `:Z`.
- `podman inspect` membaca field `Status` dan `Running`, lalu `curl` membuktikan halaman tersaji.
- Container dihentikan dan dihapus sebelum systemd mengelolanya, karena systemd mengharapkan container belum ada.
- Unit systemd dibuat dengan `podman generate systemd --new`, atau ditulis sebagai file Quadlet `webapp.container`.
- `Linger=yes`, `systemctl --user is-active webapp.service` bernilai `active`, dan layanan kembali aktif setelah container dihentikan paksa maupun setelah reboot.
- `journalctl --user -u webapp.service` menampilkan log, dan semua artefak lab bisa dibersihkan tanpa sisa container, port, atau unit.

## Persiapan

Siapkan VM RHEL 9 dengan `sudo`, akses konsol, snapshot, dan Podman terpasang. Siapkan pula registry kelas `registry.lab.example.com` yang bisa dijangkau VM. Image `docker.io/library/nginx:stable` boleh dipakai bila registry tidak tersedia; lab ini memakai `registry.lab.example.com/rhel9/httpd-24` agar alur registrynya ikut teruji. Dasar Quadlet, linger, dan siklus hidup ada di [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).

> [!WARNING]
> Anda akan membuat akun, mengubah unit systemd user, me-reboot VM, dan membuka port. Lakukan hanya di VM lab yang bisa dipulihkan lewat snapshot atau konsol, dan pastikan akses konsol tersedia sebelum reboot. Catat kondisi awal linger agar bisa dikembalikan.

## Langkah 1: Siapkan akun dan registry

Jalankan perintah berikut sebagai `student` dengan `sudo`, lalu login kembali sebagai akun baru. Kata sandi akun tersebut adalah `redhat`.

```bash
sudo useradd webapp
sudo passwd webapp
```

Keluar dari sesi dan login langsung sebagai `webapp`. Sesi systemd user hanya terbentuk saat login langsung; `su` dan `sudo -u` tidak cukup untuk langkah selanjutnya. Setelah itu daftarkan registry:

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

Masukkan `admin` dan `redhat321` saat diminta.

## Langkah 2: Siapkan konten dan izin

```bash
sudo mkdir -p /srv/webapp
sudo chown webapp:webapp /srv/webapp
echo '<h1>Aplikasi Web Tim</h1>' > /srv/webapp/index.html
chmod o+rx /srv/webapp
chmod o+r /srv/webapp/index.html
ls -ld /srv/webapp
ls -l /srv/webapp/index.html
ls -Zd /srv/webapp
```

Agar berkas dapat dibaca proses web yang berjalan sebagai pengguna tanpa hak istimewa di dalam container, direktori diberi izin `r-x` dan berkas `index.html` diberi `r--`. Direktori itu juga harus dimiliki akun yang menjalankan layanan rootless.

## Langkah 3: Jalankan container sementara

```bash
podman run -d --name webapp -p 8080:8080 \
  -v /srv/webapp:/var/www:Z registry.lab.example.com/rhel9/httpd-24
podman ps
podman inspect --format='{{.State.Status}}' webapp
podman inspect --format='{{.State.Running}}' webapp
curl -s http://localhost:8080
```

```text
$ podman inspect --format='{{.State.Status}}' webapp
running
$ podman inspect --format='{{.State.Running}}' webapp
true
$ curl -s http://localhost:8080
<h1>Aplikasi Web Tim</h1>
```
Status berubah menjadi `exited` dan `Running` menjadi `false` saat container dihentikan, lalu keduanya kembali normal setelah `podman restart`.
Opsi `Z` memberi label `container_file_t` dengan kategori MCS pada `/srv/webapp`. Tanpa itu, SELinux enforcing menolak akses container ke direktori host. Uji juga henti dan start ulang sebelum menyerahkan container ke systemd:

```bash
podman stop webapp
podman inspect --format='{{.State.Status}}' webapp
podman inspect --format='{{.State.Running}}' webapp
podman restart webapp
curl -s http://localhost:8080
```

Status berubah menjadi `exited` dan `Running` menjadi `false` saat container dihentikan, lalu keduanya kembali normal setelah `podman restart`.

## Langkah 4: Hasilkan unit systemd

Container sementara harus dihapus lebih dulu sebelum systemd mengambil alih. Dengan opsi `--new`, layanan menciptakan container pada saat start dan menghapusnya kembali pada saat stop.

```bash
mkdir -p ~/.config/systemd/user
cd ~/.config/systemd/user
podman generate systemd --new --files --name webapp
podman stop webapp
podman rm webapp
podman ps -a
```

Perintah generate menulis `container-webapp.service` di direktori tempat Anda berada. Periksa isinya dan sesuaikan bila perlu sebelum memakainya.

## Langkah 5: Pilih unit yang dijalankan

Ada dua bentuk unit yang sama-sama valid. Pilih salah satu; langkah berikutnya memakai opsi Quadlet.

Opsi A, unit hasil generate:

```bash
systemctl --user daemon-reload
systemctl --user enable --now container-webapp
systemctl --user status container-webapp --no-pager
podman ps
systemctl --user stop container-webapp
podman ps -a
systemctl --user start container-webapp
podman ps
```

`enable` membuat symlink di `default.target.wants`. Perhatikan bahwa ID container berubah setiap service di-stop lalu di-start, karena `--new` membuat container baru.

Opsi B, Quadlet. Tulis `~/.config/containers/systemd/webapp.container`:

```ini
[Unit]
Description=Webapp container

[Container]
Image=registry.lab.example.com/rhel9/httpd-24
ContainerName=webapp
PublishPort=8080:8080
Volume=/srv/webapp:/var/www:Z

[Service]
Restart=always

[Install]
WantedBy=default.target
```

```bash
systemctl --user daemon-reload
systemctl --user start webapp.service
systemctl --user is-active webapp.service
systemctl --user status webapp.service --no-pager
```

`Restart=always` adalah direktif systemd, bukan opsi Podman. Unit hasil Quadlet berstatus `generated`, jadi `enable` tidak diperlukan selama bagian `[Install]` berisi `WantedBy=default.target`. Setiap perubahan pada file `.container` harus diikuti `daemon-reload` dan `restart`.

## Langkah 6: Linger, pemulihan, dan reboot

```bash
loginctl enable-linger "$USER"
loginctl show-user "$USER" -p Linger
systemctl --user is-active webapp.service
podman kill webapp
sleep 5
systemctl --user is-active webapp.service
curl -sI http://127.0.0.1:8080 | head -n 1
sudo reboot
```

Setelah login kembali, jalankan tanpa start manual:

```bash
systemctl --user is-active webapp.service
curl -s http://127.0.0.1:8080
ss -ltn '( sport = :8080 )'
journalctl --user -u webapp.service -n 10 --no-pager
```

Linger membuat layanan user tetap hidup tanpa sesi login, sehingga container sudah berjalan saat Anda masuk kembali. Simpan output `loginctl show-user`, `systemctl --user status`, dan `journalctl --user` ke `~/bukti-29.txt`.

## Kriteria verifikasi

- Registry terdaftar dan `podman login` berhasil sebelum container dibuat.
- `curl` menampilkan `Aplikasi Web Tim` sebelum dan sesudah reboot.
- Container dihapus sebelum unit systemd diaktifkan, dibuktikan dengan `podman ps -a` yang kosong.
- Unit `container-webapp.service` atau `webapp.container` ada di direktori systemd user yang benar.
- Jika memakai `--new`, ID container berubah setelah service di-stop lalu di-start.
- `Linger=yes` dan service aktif setelah reboot tanpa perintah manual.
- Restart otomatis terbukti setelah `podman kill`.
- Label `/srv/webapp` bertipe `container_file_t` dan journal menampilkan log layanan.
- Pembersihan menyisakan `podman ps -a` kosong dan port 8080 tertutup.

## Pembersihan dan pemulihan

```bash
systemctl --user stop webapp.service
rm -f ~/.config/containers/systemd/webapp.container
rm -f ~/.config/systemd/user/container-webapp.service
systemctl --user daemon-reload
podman ps -a
ss -ltn '( sport = :8080 )'
```

Hapus image hanya jika tidak dipakai lab lain, dan kembalikan linger ke kondisi awal bila sebelumnya tidak aktif:

```bash
podman rmi registry.lab.example.com/rhel9/httpd-24
loginctl disable-linger "$USER"
```

Perintah pada blok pembersihan di atas sudah menghapus unit, container, dan image latihan serta mengembalikan linger; tidak ada pembersihan lain yang diperlukan.

> [!CAUTION]
> `podman rmi` menghapus image secara permanen. Pastikan berkas unit sudah dihapus dan `systemctl --user daemon-reload` dijalankan agar systemd tidak membuat container lagi.

**Tugas lanjutan:** buat secret dengan `printf '%s' '<token>' | podman secret create webapp_token -`, tambahkan `Secret=webapp_token` di bagian `[Container]` dari file Quadlet, lalu buktikan bahwa `/run/secrets/webapp_token` tersedia di dalam container tanpa nilainya muncul di `podman inspect`.

Pelajaran terkait: [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), [Guided Exercise: Siklus Hidup Container](/system-administration/226-guided-exercise-siklus-hidup-container), dan [Review Komprehensif](/system-administration/229-review-komprehensif).
