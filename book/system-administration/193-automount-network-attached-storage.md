# Automount Network-Attached Storage

Mount NFS permanen lewat `/etc/fstab` membuat sistem bergantung pada ketersediaan server saat boot. Autofs menyelesaikan masalah itu dengan memasang share hanya ketika path diakses, lalu melepasnya setelah tidak dipakai. Ada alasan lain yang lebih mendasar: pengguna biasa tidak boleh menjalankan `mount`, jadi tanpa automounter mereka tidak bisa memakai CD, DVD, disk lepas-pasang, maupun filesystem yang tidak dipasang saat boot.

## Cara kerja dan manfaatnya

Daemon `autofs` memantau direktori pemicu. Selama belum ada akses, isi direktori itu belum terpasang. Ketika pengguna atau aplikasi masuk ke path di bawahnya, autofs membaca map, memasang filesystem yang sesuai, lalu meneruskan akses. Setelah semua berkas ditutup dan tidak ada proses yang berada di dalam mount, autofs melepasnya kembali setelah jeda singkat.

Keuntungan yang sering terlewat:

- Filesystem yang terpasang namun idle dan filesystem yang belum terpasang sama-sama hampir tidak memakai sumber daya.
- Melepas mount setelah selesai melindungi filesystem dari kerusakan tak terduga saat masih terbuka.
- Setiap kali dipasang, autofs memakai konfigurasi yang paling mutakhir. Mount fstab bisa saja masih memakai opsi lama yang dipasang bulan lalu saat boot terakhir.
- Bila server NFS memiliki beberapa jalur atau server cadangan, autofs bisa memilih koneksi tercepat setiap kali mount diminta.

Autofs mendukung filesystem lokal maupun jaringan yang sama seperti fstab, termasuk NFS dan SMB, lengkap dengan opsi khusus protokol serta parameter keamanan. Karena memakai `mount` dan `umount` standar di sisi klien, perilaku mount yang sedang aktif sama dengan mount fstab. Autofs hanya mengatur kapan mount terjadi; izin tetap ditentukan oleh server dan hak akses Linux.

## Memasang dan mengaktifkan autofs

Pasang `autofs` dan `nfs-utils` lebih dulu. File map harus sudah ada sebelum layanan dimulai atau diaktifkan, jadi aktifkan layanannya setelah konfigurasi map selesai:

```bash
sudo dnf install -y autofs nfs-utils
```

File utama adalah `/etc/auto.master`, tetapi Anda bisa menggantinya lewat `/etc/autofs.conf`. Untuk konfigurasi tambahan, jangan sunting file utama secara langsung. Letakkan file drop-in di `/etc/auto.master.d/` dengan akhiran `.autofs`. Nama file bebas, tetapi sebaiknya bermakna. Satu file boleh memuat banyak entri, atau Anda bisa membuat beberapa file yang dikelompokkan menurut fungsi.

```text
/mnt/nfs  /etc/auto.nfs  --timeout=60
```

Kolom pertama adalah direktori dasar tempat mount point dibuat, kolom kedua file map. Opsi `--timeout=60` membuat mount dilepas setelah 60 detik tanpa akses. Opsi `--ghost` bisa ditambahkan agar mount point tetap tampak walaupun belum terpasang.

## Indirect map

Indirect map dipakai bila lokasi mount point baru diketahui saat akses terjadi. Contohnya direktori rumah pengguna yang memuat nama akun di jalannya. Autofs membuat direktori tersebut saat dibutuhkan dan menghapusnya lagi setelah mount dilepas.

Buat direktori dasar dan file map, aktifkan layanan, muat ulang konfigurasi, lalu periksa status:

```bash
sudo mkdir -p /mnt/nfs
sudo tee /etc/auto.master.d/nfs.autofs > /dev/null <<'EOF'
/mnt/nfs  /etc/auto.nfs  --timeout=60
EOF
sudo tee /etc/auto.nfs > /dev/null <<'EOF'
work  -rw,sync,fstype=nfs4  server.lab.example.com:/srv/share/work
EOF
sudo systemctl enable --now autofs
sudo systemctl reload autofs
systemctl status autofs --no-pager
```

Format baris map adalah `mount-point mount-options source-location`. Key `work` menjadi direktori `/mnt/nfs/work`. Opsi diawali tanda `-`, dipisahkan koma tanpa spasi, dan boleh memakai opsi mount manual. Dua opsi khusus autofs yang berguna adalah `-fstype=` untuk menetapkan jenis filesystem seperti `nfs4` atau `xfs`, dan `-strict` supaya kesalahan mount dianggap fatal. Sumber NFS mengikuti pola `host:/pathname`.

Nama direktori lokal tidak harus sama dengan nama ekspor di server. Autofs tidak memaksa pola penamaan tertentu pada klien. Yang harus dipenuhi adalah server mengekspor direktori dengan izin baca tulis dan pengguna yang meminta akses memiliki izin Linux yang sesuai. Bila server mengekspor `ro`, klien tetap mendapat `ro` walaupun meminta `rw`.

Perlu dicatat: bila direktori sudah ada sebelum autofs berjalan, autofs tidak menghapusnya saat layanan berhenti. Direktori yang dibuat autofs sendiri akan hilang setelah mount dilepas.

## Direct map

Direct map memetakan ekspor ke path absolut yang sudah tetap. Gunakan `/-` sebagai direktori dasar di master map:

```text
/-  /etc/auto.direct
```

```text
/mnt/docs  -rw,sync,fstype=nfs4  server.lab.example.com:/srv/docs
```

Key pada direct map selalu berupa path absolut. Direktori `/mnt` sudah ada dan tidak dikelola autofs, tetapi `/mnt/docs` dibuat dan dihapus otomatis. Cukup satu file direct map untuk seluruh sistem; isinya boleh memiliki banyak entri.

## Wildcard

Bila server mengekspor beberapa subdirektori dengan opsi yang sama, satu entri wildcard bisa mencakup semuanya:

```text
*  -rw,sync  server.lab.example.com:/srv/share/&
```

Tanda `*` adalah key yang mewakili nama direktori yang diakses, sedangkan `&` pada sumber diganti dengan nama itu. Mengakses `/mnt/nfs/work` akan memasang `server.lab.example.com:/srv/share/work`, dan direktori `work` dibuat otomatis. Pakai wildcard hanya bila semua ekspor di bawah path server memang boleh diakses, karena ini memperluas permukaan akses.

## Memverifikasi mount

Akses path untuk memicu mount, lalu periksa hasilnya:

```bash
ls /mnt/nfs/work
findmnt /mnt/nfs/work
```

Contoh keluaran (nilai dapat berbeda):

```text
$ findmnt /mnt/nfs/work
TARGET         SOURCE                              FSTYPE OPTIONS
/mnt/nfs/work  server.lab.example.com:/srv/share/work nfs4 rw,relatime,vers=4.2
```

Tunggu lebih lama dari timeout tanpa mengakses path, lalu jalankan `findmnt` lagi. Mount harus hilang, dan akses berikutnya memasangnya kembali. Gunakan `systemctl status autofs --no-pager` dan `sudo journalctl -u autofs -n 30` untuk melihat aktivitas serta kesalahan map.

`systemctl reload autofs` membaca ulang master map dan map turunan tanpa menghentikan mount aktif. Bila file master baru dibuat dan reload tidak mengenalinya, jalankan `sudo systemctl restart autofs`.

## Alternatif systemd.automount

Selain autofs, `systemd` bisa membuat unit automount otomatis dari entri `/etc/fstab` yang memakai opsi `x-systemd.automount`. Jalankan `systemctl daemon-reload` setelah mengubah opsi, lalu aktifkan unit dengan `systemctl start unit.automount`.

Nama unit mengikuti lokasi mount. Mount point `/remote/finance` menghasilkan `remote-finance.automount`, dan systemd memasang filesystem ketika direktori itu pertama kali diakses. Cara ini lebih sederhana karena tidak perlu memasang dan mengonfigurasi autofs, tetapi unit `systemd.automount` hanya mendukung mount point berupa path absolut, seperti direct map.

> [!WARNING]
> Kesalahan sintaks pada map autofs tidak selalu membuat layanan gagal total, tetapi path tertentu tidak akan terpasang. Uji setiap map dengan `sudo systemctl reload autofs`, akses path dari akun biasa, dan periksa `journalctl -u autofs` sebelum mengandalkannya di server produksi.

> [!TIP]
> Autofs tidak memerlukan entri `/etc/fstab` untuk share yang sama. Jangan membuat entri fstab dan map autofs untuk satu path, karena keduanya akan saling berebut dan menyulitkan troubleshooting.

## Checklist

- [ ] Paket `autofs` dan `nfs-utils` terpasang, layanan aktif serta enabled.
- [ ] Drop-in `/etc/auto.master.d/*.autofs` berisi direktori dasar dan file map yang benar.
- [ ] File map memakai format key, opsi berawalan `-`, dan sumber `host:/pathname`.
- [ ] Direct dan indirect map dipilih sesuai kebutuhan; `fstype=nfs4` dan `strict` dipakai bila perlu.
- [ ] Akses path memicu mount dan `findmnt` menampilkan sumber NFS.
- [ ] Mount terlepas otomatis setelah timeout dan map diperiksa lewat journal.

## Referensi

Man page `autofs`(5), `automount`(8), `auto.master`(5), `mount.nfs`(8), dan `systemd.automount`(5).

Pelajaran terkait: [Mengelola Network-Attached Storage dengan NFS](/system-administration/191-mengelola-network-attached-storage-dengan-nfs), [Guided Exercise: Automount NFS](/system-administration/194-guided-exercise-automount-nfs), dan [Lab: Mengakses Network-Attached Storage](/system-administration/195-lab-mengakses-network-attached-storage).
