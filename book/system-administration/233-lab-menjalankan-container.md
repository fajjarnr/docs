# Lab: Menjalankan Container

## Skenario

Tim membutuhkan dua layanan container rootless di satu host: database MariaDB dengan data yang bertahan setelah container dibuat ulang, dan klien web yang dibangun sendiri dari Containerfile. Keduanya harus bisa diakses lewat port yang dipetakan, dikelola dengan systemd, memakai kredensial terpisah, menyala setelah reboot, dan dapat diverifikasi dari host maupun klien lain. Anda juga diminta membuat arsip konfigurasi dan laporan bukti.

Bila sedang mempersiapkan ujian RHCSA, kerjakan lab tanpa bantuan petunjuk maupun materi sebelumnya. Keberhasilan diukur setelahnya dengan daftar Kriteria verifikasi.

## Tujuan

- Akun pengelola container dibuat, paket `container-tools` terpasang, dan registry kelas terdaftar serta bisa diakses dengan `podman login`.
- Direktori `db-dev` dan `http-dev` disalin ke home, dan `storage/database` disiapkan sebagai penyimpanan persisten.
- Container `db-app01` berjalan detached dari image MariaDB dengan variabel lingkungan sesuai tabel, port 13306 dipetakan ke 3306, dan bind mount memakai `:Z`.
- Unit systemd mengelola container yang sudah ada, bukan membuat container baru, dan container menyala saat boot lewat linger.
- Skrip SQL disalin ke dalam container dan dijalankan di sana.
- Image `http-client:9.0` dibangun dari Containerfile, lalu container `http-app01` menjawab permintaan HTTP dengan nama container dan status database.
- Layanan web persisten memakai Quadlet, secret `portal_token`, direktori `/srv/webapp` berlabel `:Z`, port 8080 dibuka permanen, dan tetap aktif setelah reboot.
- Arsip konfigurasi serta laporan verifikasi tersedia, dan pembersihan tidak menyisakan container, port, atau unit.

## Persiapan

Siapkan VM RHEL 9 dengan `sudo`, akses konsol, snapshot, Podman terpasang, dan klien lain di jaringan lab. Dasar Quadlet, secret, dan siklus hidup ada di [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container).

> [!CAUTION]
> Lab ini membuka port di firewall, mengubah unit systemd, dan me-reboot VM. Pastikan akses konsol dan snapshot tersedia. Jangan menonaktifkan SELinux atau firewalld untuk membuat layanan berjalan.

## Langkah 1: Siapkan akun dan registry

Pasang meta-paket alat container, buat akun pengelola dengan kata sandi `redhat`, lalu login sebagai akun itu. Contoh ini memakai nama `podmgr`.

```bash
sudo dnf install container-tools
sudo useradd podmgr
sudo passwd podmgr
```

Keluar dari sesi dan login sebagai `podmgr`, lalu buat sendiri konfigurasi registry dan berkas pengembangan yang dipakai latihan ini:

```bash
mkdir -p ~/.config/containers ~/container-dev/db-dev ~/container-dev/http-dev
cat > ~/.config/containers/registries.conf <<'EOF'
unqualified-search-registries = ['registry.lab.example.com']
[[registry]]
location = "registry.lab.example.com"
insecure = true
blocked = false
EOF
cat > ~/container-dev/db-dev/inventory.sql <<'EOF'
CREATE TABLE IF NOT EXISTS items (id INT PRIMARY KEY, name VARCHAR(50));
INSERT INTO items (id, name) VALUES (1, 'widget');
EOF
cat > ~/container-dev/http-dev/index.php <<'EOF'
<?php
$db = @fsockopen('db-app01', 3306, $errno, $errstr, 2);
echo 'This is the server ' . gethostname() . ' and the database is ' . ($db ? 'up' : 'down') . PHP_EOL;
if ($db) { fclose($db); }
EOF
cat > ~/container-dev/http-dev/Containerfile <<'EOF'
FROM registry.lab.example.com/rhel9/php-82:1-15
COPY index.php /var/www/html/index.php
EXPOSE 8080
CMD ["php", "-S", "0.0.0.0:8080", "-t", "/var/www/html"]
EOF
podman login registry.lab.example.com
```

Masukkan kredensial registry Anda saat diminta. Berkas `registries.conf` sudah dibuat di langkah ini, jadi login langsung memakai konfigurasi itu. Ganti alamat `registry.lab.example.com` dengan registry yang bisa Anda jangkau bila nama itu tidak tersedia.

## Langkah 2: Siapkan berkas pengembangan dan storage

```bash
cp -r ~/container-dev/*-dev .
ls -l
mkdir -p storage/database
chmod 0777 storage/database
ls -l storage/
```

Ada dua direktori, `db-dev` berisi skrip SQL dan `http-dev` berisi Containerfile. Direktori `storage/database` sengaja diberi izin penuh karena proses database di dalam container perlu menulis ke sana, bukan karena direktori itu aman untuk umum. Batasi akses host setelah lab selesai.

Siapkan pula direktori konten web milik pengguna yang menjalankan layanan:

```bash
sudo mkdir -p /srv/webapp
sudo chown "$USER" /srv/webapp
echo '<h1>Portal Container</h1>' > /srv/webapp/index.html
printf '%s' 'token-lab-rahasia' | podman secret create portal_token -
podman secret ls
```

## Langkah 3: Jalankan container database

Periksa image lebih dulu agar digest-nya tercatat, lalu buat container. Pemetaan port memakai 13306 di host dan 3306 di container supaya tidak bentrok dengan database lain di host.

```bash
skopeo inspect docker://registry.lab.example.com/rhel9/mariadb-105
```

```text
{
    "Name": "registry.lab.example.com/rhel9/mariadb-105",
    "Digest": "sha256:2bf8...fab8",
    "RepoTags": [
        "latest"
    ],
...output omitted...
}
```

Nilai variabel lingkungan untuk database:

| Variabel | Nilai |
| --- | --- |
| `MYSQL_USER` | `developer` |
| `MYSQL_PASSWORD` | `redhat` |
| `MYSQL_DATABASE` | `inventory` |
| `MYSQL_ROOT_PASSWORD` | `redhat` |

```bash
podman run -d --name db-app01 \
  -e MYSQL_USER=developer \
  -e MYSQL_PASSWORD=redhat \
  -e MYSQL_DATABASE=inventory \
  -e MYSQL_ROOT_PASSWORD=redhat \
  -p 13306:3306 \
  -v /home/podmgr/storage/database:/var/lib/mysql/data:Z \
  registry.lab.example.com/rhel9/mariadb-105
podman ps -a
```

```text
CONTAINER ID  IMAGE                                              COMMAND     CREATED         STATUS         PORTS                    NAMES
0959ba5df57d  registry.lab.example.com/rhel9/mariadb-105:latest  run-mysqld  16 seconds ago  Up 15 seconds  0.0.0.0:13306->3306/tcp  db-app01
```

Opsi `:Z` memberi label SELinux yang diperlukan agar proses database boleh menulis ke direktori host. Ganti jalur home bila akun yang Anda pakai berbeda.

## Langkah 4: Serahkan container ke systemd

Di lab sebelumnya `--new` dipakai agar systemd membuat container baru setiap start. Di sini tujuannya berkebalikan: container yang sudah ada harus dipertahankan, termasuk ID-nya. Karena itu gunakan `podman generate systemd` tanpa `--new`.

```bash
mkdir -p ~/.config/systemd/user
podman generate systemd --name db-app01 --files
mv container-db-app01.service ~/.config/systemd/user/
podman stop db-app01
systemctl --user daemon-reload
systemctl --user enable --now container-db-app01
systemctl --user status container-db-app01 --no-pager
podman ps -a
```

Container tetap muncul dengan ID yang sama setelah diaktifkan sebagai service. Catat ID itu, karena perubahan ID berarti container dibuat ulang.

```bash
loginctl enable-linger
loginctl show-user "$USER" -p Linger
```

Linger membuat unit user menyala saat sistem boot tanpa perlu login.

## Langkah 5: Jalankan skrip SQL di dalam container

```bash
podman cp /home/podmgr/db-dev/inventory.sql db-app01:/tmp/inventory.sql
podman exec -it db-app01 sh -c 'mysql -u root inventory < /tmp/inventory.sql'
```

Perintah yang sama bila dijalankan langsung di host adalah `mysql -u root inventory < /tmp/inventory.sql`, tetapi berkas dan perintahnya sengaja ditempatkan di dalam container agar memakai klien bawaan image database.

## Langkah 6: Bangun image klien web dan uji

Containerfile di `http-dev` menjadi dasar image `http-client:9.0`:

```bash
podman build -t http-client:9.0 http-dev/
```

```text
STEP 1/4: FROM registry.lab.example.com/rhel9/php-82:1-15
...output omitted...
```

Jalankan container dari image yang baru dibangun dengan port 8080 dipetakan ke 8080:

```bash
podman run -d --name http-app01 -p 8080:8080 localhost/http-client:9.0
podman ps -a
curl 127.0.0.1:8080
```

```text
This is the server http-app01 and the database is up
```

Keluaran itu membuktikan dua hal sekaligus: klien web mengenali nama containernya sendiri dan koneksi ke database dalam keadaan siap.

## Langkah 7: Pasang layanan web persisten

Hentikan dan hapus `http-app01` sebelum memakai port 8080 untuk layanan persisten, agar tidak ada dua proses yang mengikat port yang sama. Tulis `~/.config/containers/systemd/portal.container`:

```ini
[Unit]
Description=Portal web container

[Container]
Image=docker.io/library/nginx:stable
ContainerName=portal
PublishPort=8080:80
Volume=/srv/webapp:/usr/share/nginx/html:Z
Secret=portal_token

[Service]
Restart=always

[Install]
WantedBy=default.target
```

```bash
loginctl enable-linger "$USER"
systemctl --user daemon-reload
systemctl --user start portal.service
systemctl --user is-active portal.service
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
curl -s http://127.0.0.1:8080
ls -Zd /srv/webapp
```

Secret dibaca dari `/run/secrets/portal_token`, bukan dari variabel lingkungan:

```bash
podman exec portal test -s /run/secrets/portal_token && echo "secret ada"
podman inspect portal --format '{{.Config.Env}}'
podman logs --tail 5 portal
```

Dari klien lain di jaringan lab:

```bash
curl -s http://192.0.2.10:8080
```

```text
$ curl -s http://192.0.2.10:8080
<h1>Portal Container</h1>
```

## Langkah 8: Uji reboot dan buat arsip

```bash
sudo reboot
```

Setelah login kembali, tanpa start manual:

```bash
systemctl --user is-active portal.service
systemctl --user is-active container-db-app01
curl -s http://127.0.0.1:8080
sudo firewall-cmd --list-all
podman ps
journalctl --user -u portal.service -n 20 --no-pager
```

Buat arsip konfigurasi dan laporan:

```bash
tar -czf ~/backup-portal-$(date +%F).tar.gz \
  ~/.config/containers/systemd/portal.container /srv/webapp /etc/fstab
tar -tzf ~/backup-portal-*.tar.gz | head
```

Jangan menyimpan nilai secret di laporan atau arsip.

Cocokkan hasil dengan daftar Kriteria verifikasi di bawah dan perbaiki bagian yang belum memenuhi.

## Kriteria verifikasi

- Registry terdaftar dan `podman login` berhasil.
- Container `db-app01` memakai port 13306, variabel lingkungan sesuai tabel, dan volume `/var/lib/mysql/data` berlabel `:Z`.
- Unit `container-db-app01.service` ada di `~/.config/systemd/user/` dan container mempertahankan ID yang sama setelah service diaktifkan.
- `inventory.sql` berhasil dijalankan di dalam container database.
- Image `http-client:9.0` terbangun dan `curl` menampilkan `This is the server http-app01 and the database is up`.
- `systemctl --user is-active portal.service` bernilai `active` setelah reboot.
- `curl` dari host dan klien lain menampilkan `Portal Container`.
- `ls -Zd /srv/webapp` menunjukkan `container_file_t`, dan `firewall-cmd --list-all` menampilkan `8080/tcp`.
- `/run/secrets/portal_token` ada di container, sedangkan nilainya tidak muncul di `podman inspect`.
- `journalctl --user -u portal.service` menampilkan log dan arsip konfigurasi berhasil dibuat.

## Pembersihan dan pemulihan

```bash
systemctl --user stop portal.service
systemctl --user stop container-db-app01
rm -f ~/.config/containers/systemd/portal.container
rm -f ~/.config/systemd/user/container-db-app01.service
systemctl --user daemon-reload
podman secret rm portal_token
sudo firewall-cmd --permanent --remove-port=8080/tcp
sudo firewall-cmd --reload
podman ps -a
ss -ltn '( sport = :8080 )'
ss -ltn '( sport = :13306 )'
```

Kembalikan linger ke kondisi awal bila sebelumnya tidak aktif dengan `loginctl disable-linger "$USER"`. Hapus image hanya bila tidak dipakai lab lain.

> [!CAUTION]
> `podman rmi` dan penghapusan direktori `storage/database` bersifat permanen. Pastikan unit systemd sudah dihapus dan `systemctl --user daemon-reload` dijalankan sebelum menghapus image atau data database.

Pelajaran terkait: [Mengelola Siklus Hidup Container](/system-administration/225-mengelola-siklus-hidup-container), [Lab: Menjalankan Container](/system-administration/227-lab-menjalankan-container), dan [Review Komprehensif](/system-administration/229-review-komprehensif).
