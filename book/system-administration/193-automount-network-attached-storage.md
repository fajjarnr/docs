# Automount Network-Attached Storage

Memasang share NFS permanen lewat `/etc/fstab` membuat sistem bergantung pada ketersediaan server saat boot. Jika server terlambat menyala atau jaringan belum siap, boot dapat tertahan. Autofs menyelesaikan masalah itu dengan memasang share hanya ketika path diakses, lalu melepasnya kembali setelah tidak dipakai.

## Cara kerja autofs

Daemon `autofs` memantau direktori pemicu. Selama belum ada akses, isi direktori tersebut belum terpasang. Ketika user atau proses membuka path di bawahnya, autofs membaca map, memasang filesystem yang sesuai, lalu meneruskan akses. Setelah waktu idle tertentu, autofs melepas mount kembali.

Pendekatan ini berguna untuk workstation dan server yang mengakses banyak share NFS. Boot tidak menunggu server NFS, dan share yang jarang dipakai tidak memakan mount aktif. Autofs hanya mengatur mount; izin dan opsi NFS tetap ditentukan oleh server dan map.

## Memasang dan mengaktifkan autofs

Pasang paket dan aktifkan layanan:

```bash
sudo dnf install -y autofs
sudo systemctl enable --now autofs
systemctl status autofs --no-pager
```

File utama adalah `/etc/auto.master`. Jangan mengeditnya langsung untuk konfigurasi tambahan; letakkan file drop-in di `/etc/auto.master.d/` dengan akhiran `.autofs`. Setiap baris master map berisi direktori pemicu dan file map:

```text
/mnt/nfs  /etc/auto.nfs  --timeout=60
```

Direktori pemicu `/mnt/nfs` harus sudah ada. Opsi `--timeout=60` menentukan autofs melepas mount setelah 60 detik tanpa akses. Opsi `--ghost` dapat ditambahkan agar mountpoint terlihat walaupun belum terpasang.

## Menulis indirect map

File `/etc/auto.nfs` berisi satu baris per share. Formatnya adalah key, opsi mount, lalu sumber NFS:

```text
share  -rw,sync  servera.lab.example.com:/srv/share
```

Key `share` menjadi direktori `/mnt/nfs/share`. Saat path itu diakses, autofs memasang `servera.lab.example.com:/srv/share`. Untuk share read-only, ganti `-rw` menjadi `-ro`. Hindari opsi yang terlalu longgar dan pastikan server mengekspor ke subnet klien.

Buat file dengan `sudo tee` agar kepemilikan dan isinya benar:

```bash
sudo mkdir -p /mnt/nfs
sudo tee /etc/auto.master.d/nfs.autofs > /dev/null <<'EOF'
/mnt/nfs  /etc/auto.nfs  --timeout=60
EOF
sudo tee /etc/auto.nfs > /dev/null <<'EOF'
share  -rw,sync  servera.lab.example.com:/srv/share
EOF
sudo systemctl reload autofs
```

`systemctl reload autofs` membaca ulang master map dan map turunan tanpa menghentikan mount yang sudah aktif. Jika file master baru saja dibuat dan reload tidak mengenali perubahan, jalankan `sudo systemctl restart autofs`.

## Mengakses dan memverifikasi

Akses path untuk memicu mount:

```bash
ls /mnt/nfs/share
findmnt /mnt/nfs/share
```

Contoh output (nilai dapat berbeda):

```text
$ findmnt /mnt/nfs/share
TARGET          SOURCE                                  FSTYPE OPTIONS
/mnt/nfs/share  servera.lab.example.com:/srv/share      nfs4   rw,relatime,vers=4.2
```

Tunggu lebih dari timeout tanpa mengakses path, lalu periksa lagi. Mount akan hilang dari `findmnt`. Mengakses path kembali akan memasangnya lagi. Gunakan `systemctl status autofs --no-pager` dan `sudo journalctl -u autofs -n 30` untuk melihat aktivitas dan kesalahan map.

## Direct map dan wildcard

Indirect map cocok untuk banyak share dengan satu direktori pemicu. Untuk mount di path absolut yang berbeda-beda, gunakan direct map. Master map memakai `/-` dan file map berisi path lengkap sebagai key:

```text
/-  /etc/auto.direct
```

```text
/mnt/share  -rw,sync  servera.lab.example.com:/srv/share
```

Wildcard seperti `*  -rw,sync  servera.lab.example.com:/srv/&` memetakan nama direktori lokal ke nama ekspor yang sama. Gunakan hanya jika seluruh ekspor di bawah path server memang boleh diakses, karena wildcard memperluas permukaan akses.

> [!WARNING]
> Kesalahan sintaks pada map autofs tidak selalu membuat layanan gagal total, tetapi path tertentu tidak akan terpasang. Uji setiap map dengan `sudo systemctl reload autofs`, akses path dari akun biasa, dan periksa `journalctl -u autofs` sebelum mengandalkannya di server produksi.

> [!TIP]
> Autofs tidak memerlukan entri `/etc/fstab` untuk share NFS tersebut. Jangan membuat entri fstab dan map autofs untuk path yang sama, karena keduanya akan saling berebut dan membingungkan saat troubleshooting.

## Checklist

- [ ] Paket `autofs` terpasang dan layanan aktif serta enabled.
- [ ] Direktori pemicu ada dan drop-in `/etc/auto.master.d/*.autofs` berisi master map yang benar.
- [ ] File map memakai format key, opsi, dan sumber NFS yang tepat.
- [ ] Akses path memicu mount dan `findmnt` menampilkan sumber NFS.
- [ ] Mount terlepas otomatis setelah timeout dan map diperiksa lewat journal.

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Guided Exercise: Automount NFS](/system-administration/194-guided-exercise-automount-nfs), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
