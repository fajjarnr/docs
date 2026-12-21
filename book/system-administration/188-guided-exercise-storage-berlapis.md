# Guided Exercise: Storage Berlapis

Latihan ini punya dua bagian yang berdiri sendiri. Bagian pertama membuat perangkat LUKS berisi XFS lalu mendaftarkannya di `crypttab` dan `fstab` supaya bisa dibuka dan di-mount ulang. Bagian kedua membangun filesystem Stratis yang disediakan secara tipis, membuktikan ruangnya bertambah mengikuti data, lalu memulihkan berkas yang dihapus dari snapshot. Kerjakan di VM lab RHEL 9 bersnapshot memakai disk kosong yang tidak dipakai sistem.

## Tujuan dan persiapan

Pada akhir latihan Anda mampu:

- membuat perangkat LUKS, filesystem XFS, dan mount permanen lewat `/etc/crypttab` serta `/etc/fstab`;
- membuat filesystem tipis dari pool Stratis dan memverifikasi pertumbuhannya;
- mengakses data dari snapshot filesystem Stratis;
- memantau kapasitas pool tanpa bergantung pada `df`.

Siapkan tiga disk kosong: `/dev/vdb` untuk LUKS, `/dev/vdc` dan `/dev/vdd` untuk pool Stratis. Periksa keadaan awal dan pasang paket yang dibutuhkan:

```bash
lsblk -f /dev/vdb /dev/vdc /dev/vdd
rpm -q cryptsetup stratisd stratis-cli
getenforce
sudo dnf install -y cryptsetup stratisd stratis-cli
systemctl enable --now stratisd
systemctl is-active stratisd
```

Siapkan passphrase LUKS yang kuat; ketikan tidak akan ditampilkan saat dimasukkan.

> [!CAUTION]
> `cryptsetup luksFormat`, `stratis pool create`, dan `pvcreate` menulis ke disk yang dituju serta menghapus isi lama. Periksa `lsblk -f` sebelum menjalankannya, dan jangan memilih disk sistem atau disk berisi data.

## Bagian A: Perangkat LUKS terenkripsi

Buka perangkat, format hasil dekripsi dengan XFS, isi dengan berkas uji, lalu catat UUID LUKS. UUID ini berbeda dengan UUID filesystem XFS.

```bash
sudo cryptsetup luksFormat /dev/vdb
sudo cryptsetup luksOpen /dev/vdb cryptdata
lsblk -f /dev/vdb
sudo mkfs.xfs /dev/mapper/cryptdata
sudo mkdir -p /secure
sudo mount /dev/mapper/cryptdata /secure
echo "data rahasia" | sudo tee /secure/pesan.txt > /dev/null
sudo cryptsetup luksUUID /dev/vdb
```

Ketik `YES` lalu masukkan passphrase. `lsblk -f` harus menunjukkan `crypto_LUKS` pada `/dev/vdb` dan mapper `cryptdata` bertipe XFS.

Cadangkan konfigurasi, lalu daftarkan mapper dan mount memakai UUID LUKS yang benar:

```bash
sudo cp /etc/crypttab /etc/crypttab.bak
sudo cp /etc/fstab /etc/fstab.bak
luks_uuid=$(sudo cryptsetup luksUUID /dev/vdb)
echo "cryptdata UUID=$luks_uuid none luks" | sudo tee -a /etc/crypttab
echo "/dev/mapper/cryptdata /secure xfs defaults 0 0" | sudo tee -a /etc/fstab
sudo findmnt --verify
```

Nilai `none` membuat sistem meminta passphrase saat boot. Uji alur buka ulang:

```bash
sudo umount /secure
sudo cryptsetup close cryptdata
sudo cryptsetup luksOpen /dev/vdb cryptdata
sudo mount -a
findmnt /secure
cat /secure/pesan.txt
sudo findmnt --verify
```

Contoh keluaran (nilai dapat berbeda):

```text
TARGET  SOURCE                 FSTYPE OPTIONS
/secure /dev/mapper/cryptdata xfs    rw,relatime,seclabel
data rahasia
```

Bila `mount -a` gagal, jangan reboot. Periksa UUID di `/etc/crypttab`, nama mapper, dan entri `/etc/fstab`.

## Bagian B: Pool dan filesystem Stratis

Buat pool dari `/dev/vdc`, lalu periksa daftarnya. Perhatikan kolom `Total Physical`, properti `~Ca,~Cr`, dan UUID pool.

```bash
sudo stratis pool create pool1 /dev/vdc
sudo stratis pool list
```

Contoh keluaran (nilai dapat berbeda):

```text
Name                  Total Physical   Properties            UUID
pool1   5 GiB / 37.63 MiB / 4.96 GiB      ~Ca,~Cr   3557c389-7...
```

Tambahkan `/dev/vdd` untuk memperbesar pool, lalu pastikan kedua perangkat terdaftar sebagai anggota dengan tier `Data`:

```bash
sudo stratis pool add-data pool1 /dev/vdd
sudo stratis pool list
sudo stratis blockdev list pool1
```

Contoh keluaran (nilai dapat berbeda):

```text
Name                   Total Physical   Properties            UUID
pool1   10 GiB / 41.63 MiB / 9.96 GiB      ~Ca,~Cr   3557c389-7...
Pool Name   Device Node   Physical Size   Tier
pool1       /dev/vdc              5 GiB   Data
pool1       /dev/vdd              5 GiB   Data
```

Buat filesystem tipis bernama `fs1`, mount di `/srv/share`, lalu isi dengan berkas pertama. Perintah pembuatan filesystem bisa memakan waktu sampai sekitar satu menit.

```bash
sudo stratis filesystem create pool1 fs1
sudo stratis filesystem list
sudo mkdir -p /srv/share
sudo mount /dev/stratis/pool1/fs1 /srv/share
echo "Hello World!" | sudo tee /srv/share/file1 > /dev/null
sudo umount /srv/share
```

Daftar filesystem menunjukkan ruang terpakai awal, misalnya `546 MiB`. Angka ini akan naik saat data ditambahkan.

Untuk mount permanen, ambil UUID filesystem lalu tambahkan opsi `x-systemd.requires=stratisd.service`. Tanpa opsi itu boot berikutnya berhenti di `emergency.target`.

```bash
sudo lsblk --output=UUID /dev/stratis/pool1/fs1
```

```text
UUID=c7b57190-8fba-463e-8ec8-29c80703d45e /srv/share xfs defaults,x-systemd.requires=stratisd.service 0 0
```

```bash
sudo systemctl daemon-reload
sudo mount /srv/share
findmnt /srv/share
sudo systemctl reboot
```

Setelah mesin hidup kembali, jalankan `findmnt /srv/share` sekali lagi untuk memastikan filesystem tetap ter-mount. Opsi systemd akan terlihat pada keluaran `mount`.

Selanjutnya buktikan pertumbuhan dinamis. Tulis berkas 2 GiB, lalu bandingkan pemakaian sebelum dan sesudah memakai `stratis filesystem list`:

```bash
sudo dd if=/dev/urandom of=/srv/share/file2 bs=1M count=2048 status=progress
sudo stratis filesystem list
sudo stratis pool list
```

Contoh keluaran (nilai dapat berbeda):

```text
Pool Name   Name   Used      Created             Device                   UUID
pool1       fs1    2.60 GiB  Apr 08 2022 07:12   /dev/stratis/pool1/fs1   c7b5719...
```

Jangan pakai `df` untuk langkah ini. Perintah itu melaporkan ukuran 1 TiB terlepas dari alokasi sebenarnya, sehingga tidak mencerminkan ruang pool.

Terakhir, buat snapshot, hapus berkas aslinya, lalu baca berkas itu dari snapshot:

```bash
sudo stratis filesystem snapshot pool1 fs1 fs1-snap
sudo stratis filesystem list
sudo rm -f /srv/share/file1
sudo mkdir -p /srv/snap-fs1
sudo mount -o ro /dev/stratis/pool1/fs1-snap /srv/snap-fs1
cat /srv/snap-fs1/file1
sudo umount /srv/snap-fs1
sudo umount /srv/share
```

Snapshot memang mandiri dari sumbernya, tetapi tetap berada di pool yang sama. Ia bukan cadangan bila pool atau disk rusak.

## Kriteria verifikasi

- `lsblk -f /dev/vdb` menunjukkan `crypto_LUKS` dan mapper `cryptdata` bertipe XFS.
- `/etc/crypttab` memuat `cryptdata UUID=<uuid-luks> none luks`, dan `/etc/fstab` memasang `/dev/mapper/cryptdata` di `/secure`.
- Setelah mapper ditutup dan dibuka kembali, `mount -a` berhasil dan `pesan.txt` terbaca.
- `stratis pool list` menunjukkan kapasitas naik setelah `/dev/vdd` ditambahkan, dan `stratis blockdev list pool1` mencantumkan kedua perangkat.
- `stratis filesystem list` menunjukkan pemakaian naik dari sekitar 546 MiB menjadi sekitar 2.60 GiB setelah berkas 2 GiB ditulis.
- Snapshot memuat `file1` berisi `Hello World!` walaupun berkas aslinya sudah dihapus.
- `findmnt /srv/share` tetap benar setelah reboot, `sudo findmnt --verify` tidak melaporkan error, dan `getenforce` tetap `Enforcing`.

## Pembersihan dan pemulihan

Lepas mount, tutup mapper, pulihkan konfigurasi, lalu hancurkan objek Stratis:

```bash
sudo umount /srv/snap-fs1 2>/dev/null || true
sudo umount /srv/share 2>/dev/null || true
sudo umount /secure 2>/dev/null || true
sudo cryptsetup close cryptdata
sudo stratis filesystem destroy pool1 fs1-snap
sudo stratis filesystem destroy pool1 fs1
sudo stratis pool destroy pool1
sudo cp /etc/crypttab.bak /etc/crypttab
sudo cp /etc/fstab.bak /etc/fstab
sudo systemctl daemon-reload
sudo rm -f /etc/crypttab.bak /etc/fstab.bak
sudo rm -rf /secure /srv/share /srv/snap-fs1
sudo wipefs -a /dev/vdb /dev/vdc /dev/vdd
lsblk -f /dev/vdb /dev/vdc /dev/vdd
```

> [!WARNING]
> `stratis pool destroy`, `cryptsetup close`, dan `wipefs -a` menghapus akses ke data secara permanen. Pastikan semua mount sudah dilepas. Jika header LUKS rusak atau passphrase hilang, data tidak dapat dipulihkan tanpa cadangan, jadi simpan passphrase dan cadangan header di lokasi terpisah. Bila ragu, kembalikan VM dari snapshot.

Pelajaran terkait: [Mengelola Storage Berlapis](/system-administration/187-mengelola-storage-berlapis), [Lab: Mengelola Storage Stack](/system-administration/189-lab-mengelola-storage-stack), dan [Membuat dan Memperluas Logical Volume](/system-administration/185-membuat-dan-memperluas-logical-volume).
