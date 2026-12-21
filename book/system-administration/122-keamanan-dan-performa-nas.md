# Mengamankan dan Menyetel NFS serta Samba

Membuka berbagi file berarti membuka data ke jaringan. Setelah layanan NFS dan Samba berjalan, tugas berikutnya adalah mempersempit siapa yang boleh mengakses, menyesuaikan izin dan label, lalu memeriksa performa dengan ukuran yang bisa diulang.

## Least privilege pada export dan share

Batasi setiap export NFS ke subnet yang benar-benar membutuhkan, dan jadikan read-only kecuali ada kebutuhan tulis yang jelas. `root_squash` memetakan root klien menjadi `nobody`, sehingga klien tidak bisa mengubah kepemilikan file di server. Hindari `no_root_squash` dan wildcard `*` pada jaringan yang tidak tepercaya.

```text
/srv/dokumen  192.0.2.0/24(ro,sync,root_squash)
/srv/unggah   192.0.2.0/24(rw,sync,root_squash)
```

> [!CAUTION]
> `no_root_squash` memberi root klien kemampuan mengubah kepemilikan dan mode file di server, termasuk menanam file setuid. Jangan memakainya untuk share tulis umum; bila terpaksa untuk aplikasi tertentu, batasi ke satu host dan catat alasannya.

NFSv4 cukup membuka port 2049, sedangkan NFSv3 membutuhkan `mountd` dan `rpc-bind`. Di Samba, batasi share dengan `valid users`, matikan akses tamu, dan jangan memakai `guest ok = yes` tanpa alasan. Contoh pengaturan global dan share:

```ini
[global]
   map to guest = never

[keuangan]
   path = /srv/samba/keuangan
   valid users = @keuangan
   read only = yes
   browseable = yes
```

Setiap user Samba harus punya akun sistem dan password Samba sendiri lewat `smbpasswd -a`. Hapus akun dari `valid users` atau grup ketika akses tidak lagi dibutuhkan.

## Izin, identitas, dan pemetaan akses

NFS meneruskan UID dan GID klien apa adanya. Selaraskan UID dan GID aplikasi di klien dan server, bukan dengan memberi mode `777`. Untuk direktori bersama, gunakan grup dan setgid:

```bash
sudo groupadd keuangan
sudo chgrp keuangan /srv/samba/keuangan
sudo chmod 2770 /srv/samba/keuangan
```

Pada Samba, `create mask` dan `directory mask` menentukan izin file baru. Di NFS, `all_squash` bersama `anonuid` dan `anongid` berguna untuk share publik read-only, tetapi tidak cocok untuk directory tim yang butuh kepemilikan. Periksa juga opsi mount klien dengan `findmnt -t nfs4`.

Contoh output (nilai dapat berbeda):

```text
$ sudo exportfs -v
/srv/dokumen    192.0.2.0/24(ro,sync,wdelay,hide,no_subtree_check,sec=sys,root_squash,no_all_squash)
/srv/unggah     192.0.2.0/24(rw,sync,wdelay,hide,no_subtree_check,sec=sys,root_squash,no_all_squash)
$ findmnt -t nfs4
TARGET      SOURCE                      FSTYPE OPTIONS
/mnt/share  192.0.2.10:/srv/unggah   nfs4   rw,relatime,vers=4.2,rsize=1048576
```

## SELinux, firewall, dan zona

Pastikan direktori share berlabel benar. Untuk Samba, label `samba_share_t` lebih sempit daripada mengaktifkan `samba_export_all_rw` secara global. Untuk NFS, periksa `ls -Z` dan log AVC setelah ekspor dibuat. Jangan mematikan SELinux untuk menutupi masalah label.

```bash
sudo semanage fcontext -a -t samba_share_t "/srv/samba/keuangan(/.*)?"
sudo restorecon -Rv /srv/samba/keuangan
sudo ausearch -m avc -ts recent
```

Di firewalld, buka hanya service yang dipakai: `nfs`, `samba`, atau layanan NFSv3 bila diperlukan. Jika klien hanya berasal dari jaringan internal, pertimbangkan menempatkan antarmuka atau source di zona `internal` alih-alih membuka ke `public`. Uji dari klien, lalu simpan aturan permanen. Detail zona dan service ada di [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service).

> [!WARNING]
> Membuka `nfs` atau `samba` di zona `public` membuat share dapat dijangkau seluruh antarmuka. Batasi ke zona atau source internal, dan pastikan aturan diuji setelah `--reload`; perubahan runtime yang belum disimpan akan hilang.

## Pemeriksaan performa sederhana

Sebelum menyetel apa pun, ukur kondisi awal. Lihat opsi mount dan statistik NFS:

```bash
findmnt -t nfs4,nfs
nfsstat -m
nfsstat -s
```

Lalu uji throughput dari klien pada direktori uji, bukan pada data produksi:

```bash
dd if=/dev/zero of=/mnt/share/uji.bin bs=1M count=256 conv=fsync
rm /mnt/share/uji.bin
```

`conv=fsync` memaksa data turun ke penyimpanan sehingga hasil tidak menipu cache. Bandingkan dengan `sync` dan `async` hanya di lab, karena `async` berisiko kehilangan data saat server mati. Periksa juga kecepatan tautan dengan `ip -s link`, kepadatan CPU, dan `nfsiostat 5 3` bila tersedia. Untuk Samba, `smbstatus` menunjukkan sesi dan file yang terbuka. Catat angka awal, satu perubahan, lalu ukur ulang.

Contoh output (nilai dapat berbeda):

```text
$ nfsstat -m
/mnt/share from 192.0.2.10:/srv/unggah
 Flags: rw,vers=4.2,rsize=1048576,wsize=1048576,hard,proto=tcp,timeo=600,retrans=2
$ nfsstat -s
Server rpc stats:
calls      badcalls   badclnt    badauth    xdrcall
12450      0          0          0          0
```

> [!TIP]
> Catat baseline (`findmnt`, `nfsstat`, dan `dd` dengan `conv=fsync`) sebelum mengubah opsi apa pun, lalu ulangi pengukuran yang sama setelah satu perubahan agar hasilnya bisa dibandingkan.

## Checklist

- [ ] Export dibatasi subnet dan memakai `root_squash`.
- [ ] Share Samba memakai `valid users`, tanpa tamu.
- [ ] Izin direktori memakai grup dan setgid, bukan `777`.
- [ ] Label SELinux dan aturan firewalld sudah diuji dari klien.
- [ ] Ada baseline performa sebelum tuning.

Pelajaran terkait: [NFS Server dan Client](/system-administration/120-nfs-server-dan-client), [Samba dan Troubleshooting NAS](/system-administration/121-samba-dan-troubleshooting-nas), dan [Rich Rule dan Hardening Jaringan](/system-administration/131-rich-rule-dan-hardening-jaringan).
