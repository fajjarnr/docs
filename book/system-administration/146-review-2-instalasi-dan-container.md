# Review 2: Instalasi, Container, dan Kesiapan

Pelajaran terakhir ini menggabungkan instalasi, Kickstart, container, dan kebiasaan operasi harian menjadi beberapa skenario terpadu. Tujuannya bukan menghafal perintah, melainkan membiasakan diri merencanakan, menerapkan, menguji, dan memeriksa sistem secara utuh.

## Skenario 1: instalasi terjadwal dengan Kickstart

Anda diminta menyiapkan tiga server identik dengan hostname berurutan, layout LVM standar, `firewalld` aktif hanya untuk SSH, dan SELinux enforcing. Semua harus bisa diulang tanpa interaksi manual.

Tulis Kickstart yang memenuhi kebutuhan itu, validasi dengan `ksvalidator`, lalu uji di VM memakai `inst.ks=http://server/ks.cfg`:

```bash
sudo dnf install pykickstart
ksvalidator /path/ks.cfg
```

Contoh output validasi dan pemeriksaan setelah instalasi (nilai dapat berbeda):

```text
$ ksvalidator /path/ks.cfg && echo "ks.cfg valid"
ks.cfg valid

$ getenforce
Enforcing

$ sudo firewall-cmd --list-services
ssh

$ hostnamectl --static
lab01
```

Titik pemeriksaan: instalasi selesai tanpa pertanyaan, hostname dan user administratif benar, `getenforce` menunjukkan Enforcing, dan `firewall-cmd --list-services` hanya berisi `ssh`. Petunjuk: jangan menyimpan password plaintext di produksi; gunakan `--iscrypted` dengan hash dari `openssl passwd -6`. Setelah boot, daftarkan langganan dan jalankan `dnf update`. Dasar Kickstart ada di [Kickstart Lanjutan dan Validasi](/system-administration/137-kickstart-lanjutan-dan-validasi).

> [!CAUTION]
> Direktif `part` atau `clearpart --all` di Kickstart menghapus partisi dan data pada disk target tanpa konfirmasi. Uji Kickstart di VM lab dengan disk khusus, bukan di server berisi data. Jangan menulis password plaintext; simpan hash `--iscrypted` dan batasi izin file Kickstart.

## Skenario 2: container web persisten sebagai layanan

Jalankan aplikasi web dalam container sebagai layanan yang otomatis menyala saat boot dan menyimpan data di `/srv/webdata`. Akses lewat port 8080.

Gunakan Podman rootless bila memungkinkan dan kelola dengan Quadlet:

```bash
podman ps -a
podman images
systemctl --user status web.service
loginctl show-user "$USER" | grep Linger
curl -I http://localhost:8080
```

Contoh output pemeriksaan layanan (nilai dapat berbeda):

```text
$ podman ps -a
CONTAINER ID  IMAGE                           COMMAND               CREATED         STATUS         PORTS                    NAMES
3c9f1b2a7d10  docker.io/library/nginx:stable  nginx -g daemon off;  10 minutes ago  Up 10 minutes  127.0.0.1:8080->80/tcp   web

$ systemctl --user is-active web.service
active

$ loginctl show-user "$USER" | grep Linger
Linger=yes

$ curl -sI http://localhost:8080 | head -n 1
HTTP/1.1 200 OK
```

Titik pemeriksaan: container berjalan setelah reboot, data di `/srv/webdata` bertahan setelah container dibuat ulang, label SELinux pada volume benar, dan log bisa dibaca lewat `journalctl --user -u web.service`. Petunjuk: jika container gagal start setelah reboot, periksa `loginctl enable-linger`, path unit Quadlet, dan `systemctl --user daemon-reload`. Dasar Quadlet dan linger ada di [Build Image dan Container dengan systemd](/system-administration/141-build-image-dan-systemd-container) dan [Lab 29: Container Layanan dengan systemd](/system-administration/144-lab-29-container-service).

> [!WARNING]
> Layanan user tidak menyala saat boot tanpa `Linger=yes`, dan image rootless harus sudah ada di penyimpanan user tersebut karena saat boot container tidak bisa menunggu registry. Pastikan juga bind mount memakai `:Z` untuk direktori khusus container; jangan pakai `:Z` pada `/srv` secara keseluruhan atau home directory, dan jangan menonaktifkan SELinux.

## Skenario 3: aplikasi dua container dengan jaringan

Perluas skenario sebelumnya: aplikasi butuh basis data di container terpisah. Buat jaringan Podman khusus, jalankan basis data tanpa mempublikasikan port ke host, dan arahkan aplikasi ke basis data lewat nama container.

Petunjuk: gunakan `podman network create appnet`, lalu letakkan `Network=appnet` pada kedua unit Quadlet. Di dalam jaringan yang sama, nama container menjadi nama DNS. Simpan data basis data di volume host berlabel `:Z`, dan jangan menaruh kredensial di Containerfile. Uji dengan `podman logs` dan `journalctl --user`.

Contoh output pemeriksaan jaringan (nilai dapat berbeda):

```text
$ podman network ls
NETWORK ID    NAME   DRIVER
2f4c8a1b9d3e  appnet bridge
e1a7b3c5d9f2  podman bridge

$ podman logs --tail 2 api
2026/12/21 09:30:11 koneksi ke db:5432 berhasil
2026/12/21 09:30:12 server mendengarkan di 0.0.0.0:8080
```

Detail jaringan, volume, dan label SELinux ada di [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman).

Titik pemeriksaan: aplikasi dapat terhubung ke basis data setelah reboot, basis data tidak bisa diakses langsung dari host, dan data bertahan saat container dibuat ulang.

## Skenario 4: pemeriksaan kesiapan server

Ambil satu VM hasil instalasi dan tentukan apakah server ini layak dipakai. Jalankan pemeriksaan menyeluruh:

```bash
hostnamectl
subscription-manager status
getenforce
sudo firewall-cmd --list-all
systemctl --failed
df -h
podman ps -a
journalctl -p err -b
```

Perintah di atas tidak mengubah apa pun, tetapi memberi gambaran kondisi sebelum Anda menyentuh sistem. Temukan minimal satu hal yang perlu diperbaiki dan perbaiki tanpa mematikan firewall atau SELinux.

Contoh output pemeriksaan kesiapan (nilai dapat berbeda):

```text
$ subscription-manager status
Overall Status: Current

$ systemctl --failed --no-legend | wc -l
0

$ df -h | tail -n 1
/dev/mapper/rhel-root   20G  8.1G   12G  41% /

$ journalctl -p err -b --no-pager | tail -n 1
Dec 21 09:45:02 lab01 systemd[1]: Failed to start firewalld - dynamic firewall daemon.

$ podman ps -a
CONTAINER ID  IMAGE       COMMAND     CREATED     STATUS      PORTS       NAMES
```

> [!TIP]
> Jalankan pemeriksaan baca-saja sebelum mengubah apa pun dan simpan outputnya ke file bukti. Untuk skenario gagal layanan, ikuti urutan lapisan di [Strategi Menyelesaikan Lab Terpadu](/system-administration/147-strategi-lab-terpadu) dan latihan terpadu di [Lab 30: Skenario Server Produksi](/system-administration/149-lab-30-skenario-produksi).

Review keamanan dan storage ada di [Review 2: Keamanan dan Storage](/system-administration/145-review-2-keamanan-dan-storage).

## Checklist kesiapan akhir

- [ ] Bisa merencanakan instalasi dan menulis Kickstart yang tervalidasi.
- [ ] Bisa menjalankan container Podman dengan volume, jaringan, dan label SELinux.
- [ ] Bisa membuat layanan container persisten dengan Quadlet dan memeriksanya lewat journal.
- [ ] Bisa membaca log dan memeriksa layanan gagal sebelum mengubah sistem.
- [ ] Terbiasa menguji perubahan di VM dan menyiapkan akses pemulihan sebelum perubahan berisiko.

Pelajaran terkait: [Kickstart Lanjutan dan Validasi](/system-administration/137-kickstart-lanjutan-dan-validasi), [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman), dan [Lab 29: Container Layanan dengan systemd](/system-administration/144-lab-29-container-service).
