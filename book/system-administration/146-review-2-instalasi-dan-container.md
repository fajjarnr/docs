# Review 2: Instalasi, Container, dan Kesiapan

Pelajaran terakhir ini menggabungkan instalasi, Kickstart, container, dan kebiasaan operasi harian menjadi beberapa skenario terpadu. Tujuannya bukan menghafal perintah, melainkan membiasakan diri merencanakan, menerapkan, menguji, dan memeriksa sistem secara utuh.

## Skenario 1: Instalasi terjadwal dengan Kickstart

Anda diminta menyiapkan tiga server identik dengan hostname berurutan, layout LVM standar, `firewalld` aktif hanya untuk SSH, dan SELinux enforcing. Semua harus bisa diulang tanpa interaksi manual.

Tulis Kickstart yang memenuhi kebutuhan itu, validasi dengan `ksvalidator`, lalu uji di VM memakai `inst.ks=http://server/ks.cfg`:

```bash
sudo dnf install -y pykickstart
ksvalidator /path/ks.cfg
```

Titik pemeriksaan: instalasi selesai tanpa pertanyaan, hostname dan user administratif benar, `getenforce` menunjukkan Enforcing, dan `firewall-cmd --list-services` hanya berisi `ssh`. Petunjuk: jangan menyimpan password plaintext di produksi; gunakan `--iscrypted` dengan hash dari `openssl passwd -6`. Setelah boot, daftarkan langganan dan jalankan `dnf update`.

## Skenario 2: Container web persisten sebagai layanan

Jalankan aplikasi web dalam container sebagai layanan yang otomatis menyala saat boot dan menyimpan data di `/srv/webdata`. Akses lewat port 8080.

Gunakan Podman rootless bila memungkinkan dan kelola dengan Quadlet:

```bash
podman ps -a
podman images
systemctl --user status web.service
loginctl show-user $USER | grep Linger
curl -I http://localhost:8080
```

Titik pemeriksaan: container berjalan setelah reboot, data di `/srv/webdata` bertahan setelah container dibuat ulang, label SELinux pada volume benar, dan log bisa dibaca lewat `journalctl --user -u web.service`. Petunjuk: jika container gagal start setelah reboot, periksa `loginctl enable-linger`, path unit Quadlet, dan `systemctl --user daemon-reload`.

## Skenario 3: Aplikasi dua container dengan jaringan

Perluas skenario sebelumnya: aplikasi butuh basis data di container terpisah. Buat jaringan Podman khusus, jalankan basis data tanpa mempublikasikan port ke host, dan arahkan aplikasi ke basis data lewat nama container.

Petunjuk: gunakan `podman network create appnet`, lalu letakkan `Network=appnet` pada kedua unit Quadlet. Di dalam jaringan yang sama, nama container menjadi nama DNS. Simpan data basis data di volume host berlabel `:Z`, dan jangan menaruh kredensial di Containerfile. Uji dengan `podman logs` dan `journalctl --user`.

Titik pemeriksaan: aplikasi dapat terhubung ke basis data setelah reboot, basis data tidak bisa diakses langsung dari host, dan data bertahan saat container dibuat ulang.

## Skenario 4: Pemeriksaan kesiapan server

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

## Checklist kesiapan akhir

- [ ] Bisa merencanakan instalasi dan menulis Kickstart yang tervalidasi.
- [ ] Bisa menjalankan container Podman dengan volume, jaringan, dan label SELinux.
- [ ] Bisa membuat layanan container persisten dengan Quadlet dan memeriksanya lewat journal.
- [ ] Bisa membaca log dan memeriksa layanan gagal sebelum mengubah sistem.
- [ ] Terbiasa menguji perubahan di VM dan menyiapkan akses pemulihan sebelum perubahan berisiko.
