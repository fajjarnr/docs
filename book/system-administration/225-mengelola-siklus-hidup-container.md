# Mengelola Siklus Hidup Container

Perintah `podman run` hanya menciptakan container. Pekerjaan administrator dimulai setelahnya: membaca status, menghentikan proses dengan rapi, menyalakan kembali, membuang yang tidak dipakai, dan menjaga agar data serta kredensial tidak hilang bersama container. Podman menyediakan subcommand untuk mengubah keadaan sekaligus menanyakan informasi. Keduanya menerima nama maupun ID container, jadi Anda dapat memakai salah satunya.

Keadaan container dan perintah yang mengubahnya dirangkumkan di sini:

```mermaid
flowchart LR
  Reg["registry"] -->|pull| Lokal["image lokal"]
  Lokal -->|push| Reg
  Lokal -->|rmi| Hilang["image terhapus"]
  Lokal -->|create| Buat["created"]
  Buat -->|run| Jalan["running"]
  Jalan -->|pause| Beku["paused"]
  Beku -->|unpause| Jalan
  Jalan -->|stop atau kill| Exited["exited"]
  Exited -->|start| Jalan
  Jalan -->|restart| Jalan
  Exited -->|restart policy ya| Jalan
  Exited -->|restart policy tidak| Hapus["deleted"]
  Jalan -->|exited atau OOM| Exited
  Jalan -->|commit| Lokal
  Exited -->|rm| Hapus
  Jalan -->|rm -f| Hapus
  Exec["exec"] --> Jalan
```

## Membaca keadaan container

`podman ps` menampilkan container yang sedang berjalan. Barisnya memuat ID, image yang dipakai, perintah saat container dimulai, waktu pembuatan, status, pemetaan port, dan nama. Container yang sudah berhenti tidak muncul di sini sampai Anda menambahkan `-a` atau `--all`.

```bash
podman ps
podman ps --all
podman inspect portal
podman inspect --format='{{.State.Status}}' portal
podman inspect --format='{{.State.Running}}' portal
```

`podman inspect` mengembalikan larik JSON berisi hampir semua hal tentang container: pengaturan jaringan, penggunaan CPU, variabel lingkungan, status, pemetaan port, dan volume. Keluarannya panjang, sehingga mencari satu field sering lebih mudah dengan `--format`. Opsi ini menerima ekspresi template Go, yaitu penanda di antara `{{` dan `}}`. Nama field diawali titik dan huruf kapital, misalnya `.State.Status` untuk mengambil field `Status` dari objek `State`.

```text
$ podman inspect --format='{{.State.Status}}' portal
running
$ podman inspect --format='{{.State.Running}}' portal
true
```

Perintah yang dipakai untuk menanyakan keadaan container dan image:

```mermaid
flowchart LR
  Cari["search images"] --> Reg["registry eksternal"]
  Inspeksi["inspect"] --> Lokal["image di storage lokal"]
  Ps["ps"] --> Jalan["container running"]
  Top["top"] --> Jalan
  Stats["stats"] --> Jalan
  Log["logs"] --> Jalan
  PsA["ps -a"] --> Berhenti["container stopped"]
```

## Menghentikan, membekukan, dan menyalakan lagi

`podman stop` mengirim sinyal `SIGTERM` sehingga proses di dalam container sempat melakukan pembersihan sebelum mati. Jika proses tidak merespons, Podman mengirim `SIGKILL` setelah sepuluh detik. Tenggat itu dapat diubah dengan `--time`, misalnya `podman stop --time=100` untuk memberi waktu seratus detik. Tambahkan `--all` bila semua container berjalan ingin dihentikan sekaligus.

`podman kill` memilih jalan pintas: sinyal `SIGKILL` dikirim langsung, tanpa masa tunggu. `podman pause` berbeda lagi. Ia mengirim `SIGSTOP` untuk membekukan semua proses di dalam container, dan `podman unpause` melanjutkannya kembali. Sementara itu `podman restart` memulai ulang container yang masih berjalan maupun yang sudah berhenti.

| Perintah | Sinyal atau tindakan | Kapan dipakai |
| --- | --- | --- |
| `podman stop` | `SIGTERM`, lalu `SIGKILL` setelah 10 detik | Menghentikan dengan rapi |
| `podman kill` | `SIGKILL` langsung | Proses tidak merespons |
| `podman pause` | `SIGSTOP` | Membekukan sementara tanpa menghentikan |
| `podman unpause` | Melanjutkan proses | Memulihkan container yang dibekukan |
| `podman restart` | Stop lalu start, atau start dari berhenti | Memulai ulang layanan |

Berhenti tidak sama dengan dihapus. Container yang berhenti tetap ada di host dan masih terlihat lewat `podman ps --all`. Container juga bisa dibuat tanpa langsung dijalankan dengan `podman create --name app <image>`, lalu dinyalakan kemudian dengan `podman start app`. Proses di dalamnya bisa berakhir karena selesai dengan normal, mengalami kesalahan, atau kehabisan memori (OOM). Dalam semua kasus statusnya menjadi `exited` dan container ikut terdaftar bersama container lain yang berhenti.

## Membuang container

`podman rm` hanya menerima container yang sudah berhenti. Container yang masih berjalan ditolak sampai dihentikan atau dihapus dengan `--force` (`-f`). Opsi `--all` (`-a`) menghapus semua container yang berhenti, tetapi tidak menyentuh yang masih berjalan. Gabungkan `--force` dan `--all` jika Anda memang ingin menghapus semuanya, termasuk yang aktif.

```bash
podman stop portal
podman rm portal
podman ps -a
podman rm --all
podman rm --all --force
podman container prune
```

Untuk pekerjaan sekali jalan, `podman run --rm` lebih praktis: container dihapus sendiri setelah prosesnya selesai. `podman container prune` membersihkan container yang sudah berhenti tanpa perlu menyebut nama satu per satu.

> [!CAUTION]
> `podman rm` dan `podman rm -f` menghapus container beserta layer writable-nya secara permanen. Data yang tidak berada di volume atau bind mount host akan hilang.

## Data yang tidak ikut terhapus

Secara bawaan semua tulisan aplikasi masuk ke layer writable milik container. Karena layer itu ikut dibuang bersama container, data baru hilang saat container dihapus. Cara bertahannya adalah memasang direktori atau volume host lewat opsi `-v` (`--volume`), tetapi hak akses sistem file tetap harus benar.

Perhatikan image MariaDB. Proses `mysql` harus memiliki direktori `/var/lib/mysql`, sama seperti ketika MariaDB dipasang langsung di host. Direktori yang dipasang harus dimiliki pengguna dan grup `mysql`, atau UID dan GID-nya apabila MariaDB tidak terpasang di host. Container yang dijalankan sebagai root memetakan UID dan GID host langsung ke dalam container, sehingga angkanya sama di dua sisi.

Container rootless bekerja lain. Podman menjalankannya di dalam user namespace, sehingga pengguna di dalam container merasa menjadi root. Untuk melihat pemetaan itu, jalankan perintah di dalam namespace dengan `podman unshare`:

```bash
podman unshare cat /proc/self/uid_map
podman unshare cat /proc/self/gid_map
podman exec -it db01 grep mysql /etc/passwd
```

```text
         0       1000          1
         1     100000      65536
mysql:x:27:27:MySQL Server:/var/lib/mysql:/sbin/nologin
```

Baris pertama memetakan root di dalam container (UID dan GID 0) ke pengguna host dengan UID dan GID 1000. Baris kedua memetakan ID 1 ke 100000, dan setiap ID setelahnya naik satu, jadi UID 30 di dalam container menjadi 100029 di host. Karena pengguna `mysql` di image memiliki UID 27, direktori host perlu dimiliki oleh 100026.

```bash
mkdir /home/user/db_data
podman unshare chown 27:27 /home/user/db_data
ls -l /home/user/
```

```text
drwxrwxr-x. 3 100026 100026 18 May  5 14:37 db_data
```

Setelah kepemilikan benar, direktori dapat dipasang saat container dibuat:

```bash
podman run -d --name db01 \
  -e MYSQL_USER=student \
  -e MYSQL_PASSWORD=student \
  -e MYSQL_DATABASE=dev_data \
  -e MYSQL_ROOT_PASSWORD=redhat \
  -v /home/user/db_data:/var/lib/mysql \
  registry.lab.example.com/rhel8/mariadb-105
```

Bila container ternyata `Exited (1)`, jangan langsung menghapusnya. `podman container logs db01` biasanya memperlihatkan `mkdir: cannot create directory '/var/lib/mysql/db_data': Permission denied` dan `Fatal error Can't create database directory '/var/lib/mysql/db_data'`. Penyebabnya bukan kepemilikan saja, melainkan konteks SELinux pada direktori host. Podman baru boleh mengakses direktori itu bila tipenya `container_file_t`.

Cara paling sederhana adalah menambahkan `Z` pada opsi `-v` saat menjalankan container, sehingga Podman memberi label yang tepat sekaligus menambahkan kategori MCS khusus untuk container tersebut:

```bash
podman run -d --name db01 \
  -e MYSQL_USER=student \
  -e MYSQL_PASSWORD=student \
  -e MYSQL_DATABASE=dev_data \
  -e MYSQL_ROOT_PASSWORD=redhat \
  -v /home/user/db_data:/var/lib/mysql:Z \
  registry.lab.example.com/rhel8/mariadb-105
podman run --rm -v /srv/appdata:/data:Z registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'echo halo > /data/coba.txt'
ls -Zd /srv/appdata
```

```text
system_u:object_r:container_file_t:s0:c81,c1009 db_data
```

Opsi `:Z` memberi label privat untuk satu container, sedangkan `:z` memberi label yang boleh dipakai bersama beberapa container. Volume bernama juga sering lebih mudah karena Podman yang mengurusnya:

```bash
podman volume create dbdata
podman volume ls
podman volume inspect dbdata
podman run -d --name db -v dbdata:/var/lib/postgresql/data postgres:15
```

Volume tetap ada setelah container dihapus, lalu dapat dipasang ke container pengganti.

> [!WARNING]
> `:Z` me-relabel seluruh isi path host. Pakai hanya pada direktori yang memang disiapkan untuk container, bukan home directory, seluruh `/srv`, atau direktori yang dibaca layanan host lain. Jangan mematikan SELinux sebagai jalan pintas.

## Kredensial terpisah dari perintah

Password dan token sebaiknya tidak ditulis di Containerfile, argumen `podman run`, atau opsi `-e`, karena nilainya mudah terlihat di riwayat shell dan di `podman inspect`. `podman secret` menyimpan nilai tersebut dan memasangkannya sebagai file di `/run/secrets/<nama>` di dalam container.

```bash
printf '%s' '<password-db>' | podman secret create db_password -
podman secret ls
podman run -d --name dbclient --secret db_password \
  registry.access.redhat.com/ubi9/ubi-minimal \
  sh -c 'test -s /run/secrets/db_password && sleep 3600'
podman exec dbclient sh -c 'wc -c < /run/secrets/db_password'
podman secret rm db_password
```

```text
$ podman secret ls
ID                         NAME         DRIVER    CREATED         UPDATED
3f9c2a1b8d7e6f5c           db_password  file      12 seconds ago  12 seconds ago
```

Aplikasi membaca isi file `/run/secrets/db_password`, bukan variabel lingkungan. Secret tetap dapat dibaca oleh siapa pun yang memiliki akses ke penyimpanan Podman pengguna tersebut, jadi batasi akses host dan pakai mode rootless bila memungkinkan. Hapus secret yang sudah tidak dipakai.

## Container sebagai layanan systemd

Di lingkungan tradisional, web server atau database disiapkan agar menyala saat boot dan berjalan terus sebagai layanan systemd. Administrator mengelolanya dengan `systemctl`. Pengguna biasa juga dapat membuat file unit systemd untuk container rootless miliknya, lalu memperlakukannya seperti layanan lain.

Podman dapat membuat file unit itu. Opsi `--name` memilih container, sedangkan `--files` menulis file ke disk alih-alih mencetaknya ke layar:

```bash
podman generate systemd --name web --files
mkdir -p ~/.config/systemd/user
systemctl --user daemon-reload
systemctl --user start container-web.service
systemctl --user status container-web.service
systemctl --user stop container-web.service
systemctl --user enable container-web.service
```

Baca dan sesuaikan berkas hasil generasi sebelum memindahkannya ke `~/.config/systemd/user/`. Setiap kali berkas unit ditambah atau diubah, jalankan `systemctl --user daemon-reload` agar systemd mengenalinya. Perintah `start`, `stop`, `status`, `enable`, dan `disable` kemudian bekerja seperti pada layanan sistem.

Secara bawaan unit `--user` menyala ketika pengguna login dan mati saat logout. `loginctl enable-linger` mengubahnya: layanan boleh start saat sistem boot dan berhenti saat shutdown, tanpa sesi login. `loginctl disable-linger` membatalkannya.

```bash
loginctl enable-linger "$USER"
loginctl show-user "$USER" -p Linger
```

RHEL 9 juga menyediakan Quadlet, yaitu file `.container` yang diterjemahkan menjadi unit systemd. Letaknya `~/.config/containers/systemd/` untuk layanan user atau `/etc/containers/systemd/` untuk layanan sistem.

```ini
# ~/.config/containers/systemd/web.container
[Unit]
Description=Web container

[Container]
Image=docker.io/library/nginx:stable
ContainerName=web
PublishPort=8080:80
Volume=/srv/webdata:/usr/share/nginx/html:Z

[Service]
Restart=always

[Install]
WantedBy=default.target
```

```bash
systemctl --user daemon-reload
systemctl --user start web.service
systemctl --user status web.service
journalctl --user -u web.service
```

Unit hasil Quadlet berstatus `generated`, sehingga tidak perlu `systemctl --user enable`; bagian `[Install]` dengan `WantedBy=default.target` sudah mengurusnya saat boot. Linger tetap diperlukan agar layanan user berjalan tanpa login. Setelah mengubah file `.container`, jalankan `daemon-reload` lalu `restart`. Untuk layanan sistem, gunakan `systemctl` tanpa `--user`.

> [!TIP]
> `podman generate systemd` cocok untuk container yang sudah ada dan ingin dipertahankan. Tambahkan `--new` bila systemd harus membuat container saat service start dan menghapusnya saat service stop. Quadlet lebih ringkas untuk konfigurasi baru karena seluruh opsi container ditulis dalam satu file.

## Checklist

- [ ] Perintah `ps`, `inspect`, `stop`, `kill`, `pause`, `restart`, `rm`, dan `--rm` dipahami.
- [ ] Saya dapat membedakan sinyal `SIGTERM`, `SIGKILL`, dan `SIGSTOP`.
- [ ] Saya tahu bahwa `exited` berbeda dari `removed`, dan mengapa container berhenti tetap muncul di `ps -a`.
- [ ] Data aplikasi disimpan di volume bernama atau bind mount berlabel `:Z`, dengan kepemilikan UID dan GID yang benar pada container rootless.
- [ ] Kredensial memakai `podman secret`, bukan `-e` atau argumen perintah.
- [ ] Layanan jangka panjang dikelola unit systemd atau Quadlet, log dibaca lewat journal, dan linger aktif untuk layanan user.

## Referensi

Man page `podman-inspect`(1), `podman-stop`(1), `podman-restart`(1), `podman-rm`(1), `podman-run`(1), dan `podman-unshare`(1).

Pelajaran terkait: [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), [Guided Exercise: Siklus Hidup Container](/system-administration/226-guided-exercise-siklus-hidup-container), dan [Lab: Menjalankan Container](/system-administration/227-lab-menjalankan-container).
