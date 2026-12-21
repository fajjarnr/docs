# Review 1: Layanan, Jaringan, Paket, dan Storage

Latihan ini menutup review pertama untuk bagian sistem: proses, systemd, SSH, jaringan, paket, dan filesystem. Bentuknya skenario yang harus dibuktikan dengan checkpoint. Gunakan VM RHEL 9 yang boleh dimodifikasi dan sudah bisa di-snapshot.

## Skenario 3: proses, service, dan SSH

Skenario: layanan web internal tidak bisa diakses dari host lain. Temukan penyebabnya dan pastikan layanan berjalan serta port terbuka. Gunakan `nginx` atau `httpd` yang tersedia di repositori. Sekaligus pastikan `sshd` berjalan dan Anda bisa login dengan kunci.

Checkpoint:

- `systemctl is-enabled` dan `systemctl is-active` untuk layanan menunjukkan status yang diharapkan.
- `ss -tulpn` menunjukkan port 80 atau 443 mendengarkan.
- `journalctl -u nginx -n 50` tidak menunjukkan error konfigurasi.
- Dari host lain, `curl http://IP-VM` mendapat respons.
- `sshd` berjalan dan login dengan kunci berhasil.
- `ps aux` menunjukkan proses layanan yang sedang diperiksa.

Petunjuk: mulai dari `systemctl status`. Jika gagal, baca log dan uji konfigurasi dengan `nginx -t`. Jika berjalan tetapi tidak bisa diakses, periksa `ss`, `firewall-cmd --list-all`, dan `ip addr`. Di RHEL 9 firewall default adalah `firewalld`; buka layanan dengan `firewall-cmd --add-service=http --permanent` lalu `firewall-cmd --reload`. Untuk SSH, periksa `/etc/ssh/sshd_config` dan jalankan `sshd -t` sebelum restart. Saat menghentikan proses uji, coba `kill` biasa sebelum `kill -9`. Catat setiap langkah di notes singkat.

## Skenario 4: jaringan dan dukungan

Skenario: atur antarmuka kedua dengan alamat statis `192.0.2.50/24`, gateway `192.0.2.1`, dan DNS `1.1.1.1`. Pastikan perubahan bertahan setelah reboot. Lalu kumpulkan laporan `sos report` untuk simulasi tiket dukungan.

Checkpoint:

- `nmcli connection show` menampilkan profil baru dengan `ipv4.method manual`.
- `ip addr show` menampilkan alamat statis pada antarmuka yang benar.
- `ip route` menampilkan rute default yang sesuai.
- Setelah `reboot`, alamat dan rute masih terpasang.
- `getent hosts` untuk nama lokal berhasil atau gagal sesuai isi `/etc/hosts`.
- `sos report --batch` menghasilkan arsip di `/var/tmp` tanpa error.

Petunjuk: gunakan `nmcli connection add`, `nmcli connection modify`, lalu `nmcli connection up`. Untuk rute tambahan gunakan `+ipv4.routes`. Pastikan `connection.autoconnect yes`. Setelah reboot, bandingkan `nmcli device status` dengan kondisi sebelum reboot. Saat membuat sos report, catat `case-id`, periksa nama arsip dan ukurannya, dan pastikan tidak ada data sensitif sebelum dikirim.

## Skenario 5: paket dan filesystem

Skenario: tambahkan disk baru ke VM, buat satu partisi, format dengan XFS, pasang permanen di `/srv/data`, lalu pasang paket `tmux` dan `rsync` dan catat versinya.

Checkpoint:

- `lsblk -f` menunjukkan partisi dengan filesystem XFS dan mount point `/srv/data`.
- `blkid` menampilkan UUID yang sama dengan yang ada di `/etc/fstab`.
- `mount -a` selesai tanpa error dan `df -hT /srv/data` menunjukkan filesystem terpasang.
- `rpm -q tmux rsync` menampilkan versi terpasang.
- `dnf history` mencatat transaksi pemasangan.

Contoh output (nilai dapat berbeda):

```text
$ rpm -q tmux rsync
tmux-3.2a-4.el9.x86_64
rsync-3.2.3-9.el9.x86_64
$ df -hT /srv/data
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vdb1      xfs    10G  1.1G  8.9G  11% /srv/data
```

Petunjuk: pelajari kembali [Partisi dan Filesystem](/system-administration/065-partisi-dan-filesystem) dan [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk) bila ragu. Gunakan `fdisk` atau `parted` untuk membuat partisi, lalu `mkfs.xfs`. Ambil UUID dari `blkid`, bukan dari nama disk. Setelah partisi diperbesar, `xfs_growfs /srv/data` memperluas XFS yang sedang mounted. Jangan lupa `mount -a` sebelum reboot. Jika Anda salah memilih perangkat, berhenti dan periksa `lsblk` sebelum menjalankan perintah destruktif; formatter menimpa data tanpa konfirmasi.

> [!CAUTION]
> `fdisk`, `parted`, dan `mkfs.xfs` menghapus data pada perangkat target tanpa konfirmasi. Pastikan `/dev/vdb` atau partisi yang dipilih bukan disk sistem sebelum menulis tabel partisi atau memformat.

## Checklist

- [ ] Saya bisa membaca proses dengan `ps` dan `top`, serta menghentikan proses dengan sinyal yang tepat.
- [ ] Saya bisa membuat unit systemd sederhana, memeriksa status, dan membaca log dengan `journalctl`.
- [ ] Saya bisa mengonfigurasi SSH dengan kunci dan membatasi akses root.
- [ ] Saya bisa mengatur koneksi dengan `nmcli`, memeriksa IP, rute, dan port terbuka.
- [ ] Saya bisa memasang dan menghapus paket dengan `dnf`, serta memeriksa file dengan `rpm`.
- [ ] Saya bisa membuat, memasang, dan memverifikasi filesystem di `/etc/fstab`.
- [ ] Saya bisa mengumpulkan bukti dengan `sos report` dan menulis catatan troubleshooting.

Jika ada item yang belum yakin, ulangi latihan terkait. Bab-bab berikutnya memakai kemampuan ini setiap hari.

Pelajaran terkait: [Partisi dan Filesystem](/system-administration/065-partisi-dan-filesystem), [Mount, fstab, dan Ruang Disk](/system-administration/066-mount-fstab-dan-ruang-disk), dan [Review 1: Command Line dan Sistem](/system-administration/075-review-1-command-line-dan-sistem).
