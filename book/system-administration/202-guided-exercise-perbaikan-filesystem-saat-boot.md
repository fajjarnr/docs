# Guided Exercise: Perbaikan Filesystem saat Boot

Latihan ini membuat entri `/etc/fstab` yang tidak valid sehingga boot berhenti. Anda akan masuk ke emergency mode, mencari unit yang gagal, memperbaiki berkas fstab, lalu membuktikan sistem boot normal kembali.

## Tujuan dan persiapan

Pada akhir latihan Anda mampu:

- mendiagnosa kegagalan mount dari pesan boot dan `journalctl`;
- memakai emergency mode untuk memulihkan sistem;
- menjelaskan bedanya UUID salah dan mount point yang tidak ada;
- membuktikan perubahan fstab dengan `mount -a` sebelum reboot.

Siapkan VM RHEL 9 dengan snapshot bernama `sebelum-perbaikan-fstab`, akses konsol, dan password root yang diketahui. Pastikan sistem boot normal dan `sudo mount -a` selesai tanpa error:

```bash
sudo mount -a
echo "exit: $?"
```

Simpan cadangan fstab:

```bash
sudo cp -a /etc/fstab /root/fstab.bak
```

> [!WARNING]
> Jangan me-reboot sistem produksi dengan fstab yang gagal. Latihan ini hanya untuk VM lab bersnapshot. Pastikan akses konsol tersedia sebelum melanjutkan.

## Langkah 1: Tambahkan entri fstab yang tidak valid

Tambahkan baris dengan UUID yang tidak ada. Mount point sengaja dibuat supaya satu-satunya masalah adalah perangkat yang tidak ditemukan.

```bash
sudo mkdir -p /mnt/data
echo 'UUID=00000000-0000-0000-0000-000000000000 /mnt/data xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo mount -a
```

`sudo mount -a` harus gagal dengan pesan yang menyebut UUID itu tidak ditemukan.

## Langkah 2: Amati boot yang macet dan masuk emergency

Reboot dari konsol:

```bash
sudo systemctl reboot
```

Boot akan berhenti pada pekerjaan mount yang menunggu perangkat. Bila Anda mengirim `Ctrl+Alt+Del` terlalu cepat, perintah itu mungkin tidak segera memulai ulang; tunggu sampai pekerjaan mencapai timeout. Sistem akhirnya membuka emergency shell sendiri dengan prompt `Give root password for maintenance (or press Control-D to continue)`.

Alternatifnya, masuk lewat GRUB:

1. Saat menu muncul, tekan sembarang tombol kecuali `Enter`.
2. Pilih entri default, tekan `e`.
3. Pindah ke baris `linux`, tekan `End`, lalu tambahkan `systemd.unit=emergency.target`.
4. Tambahkan `video=640x480` atau `vga=ask` bila konsol sulit dibaca.
5. Tekan `Ctrl+x`.

Masukkan password root, lalu periksa keadaan:

```bash
mount
mount -o remount,rw /
cat /etc/fstab
systemctl --failed
journalctl -xb -p err | tail -n 20
```

Perintah `mount` menunjukkan root terpasang dengan opsi `ro`. Karena itu root harus di-remount menjadi `rw` sebelum fstab disunting.

## Langkah 3: Perbaiki fstab dan boot ulang

Hapus baris UUID palsu, muat ulang systemd, lalu uji seluruh entri:

```bash
sed -i '/^UUID=00000000-0000-0000-0000-000000000000 \/mnt\/data xfs defaults 0 0$/d' /etc/fstab
systemctl daemon-reload
mount -a
echo "exit: $?"
```

Perlu dibedakan dengan kasus lain: bila `mount -a` menghasilkan `mount: /mnt/data: mount point does not exist`, berarti direktori mount point-nya yang hilang, bukan UUID-nya. Buat direktori itu dengan `mkdir -p`, lalu ulangi `mount -a`.

Bila `mount -a` mengembalikan `exit: 0`, reboot:

```bash
systemctl reboot
```

Setelah boot normal, verifikasi:

```bash
systemctl get-default
findmnt /mnt/data || echo "/mnt/data tidak terpasang"
sudo mount -a
cat /proc/cmdline
```

`/mnt/data` tidak boleh terpasang karena entrinya sudah dihapus. `/proc/cmdline` tidak boleh memuat `systemd.unit=emergency.target`.

## Kriteria verifikasi

- Sistem boot normal tanpa prompt emergency mode.
- `grep -c '00000000-0000-0000-0000-000000000000' /etc/fstab` menampilkan `0`.
- `sudo mount -a` selesai dengan exit code 0.
- `systemctl --failed` tidak menampilkan unit mount yang gagal.
- `journalctl -b -p err` tidak menunjukkan kegagalan mount untuk `/mnt/data` pada boot terakhir.
- Anda dapat menjelaskan beda antara perangkat tidak ditemukan dan mount point tidak ada.

## Pembersihan dan pemulihan

Pulihkan fstab asli, hapus mount point, lalu verifikasi:

```bash
sudo cp -a /root/fstab.bak /etc/fstab
sudo rm -f /root/fstab.bak
sudo rmdir /mnt/data
sudo systemctl daemon-reload
sudo mount -a
```

Anda juga dapat mengembalikan snapshot `sebelum-perbaikan-fstab`. Bila ada entri lain yang bermasalah, perbaiki satu per satu dengan membandingkan `lsblk -f` dan `blkid` sebelum reboot berikutnya.

Pelajaran terkait: [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot), [Memilih Target Boot](/system-administration/197-memilih-target-boot), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
