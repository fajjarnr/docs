# Guided Exercise: Perbaikan Filesystem saat Boot

Latihan ini mensimulasikan entri `/etc/fstab` yang rusak sehingga sistem berhenti di emergency mode. Anda akan memperbaiki fstab dari shell darurat dan memastikan sistem kembali boot normal.

## Tujuan dan persiapan

Siapkan VM RHEL 9 dengan snapshot bernama `sebelum-perbaikan-fstab`, akses konsol, dan password root yang diketahui. Pastikan sistem saat ini boot normal dan `sudo mount -a` selesai tanpa error:

```bash
sudo mount -a
echo "exit: $?"
```

Simpan cadangan fstab agar dapat dipulihkan:

```bash
sudo cp -a /etc/fstab /root/fstab.bak
```

## Langkah 1: Tambahkan entri fstab yang tidak valid

Buat mountpoint dan tambahkan baris dengan UUID yang tidak ada:

```bash
sudo mkdir -p /mnt/data
echo 'UUID=00000000-0000-0000-0000-000000000000 /mnt/data xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo mount -a
```

`sudo mount -a` harus gagal dengan pesan yang menyebut UUID tersebut tidak ditemukan. Ini mengonfirmasi entri bermasalah.

> [!WARNING]
> Jangan me-reboot sistem produksi dengan fstab yang gagal. Latihan ini hanya untuk VM lab dengan snapshot. Pastikan Anda memiliki akses konsol sebelum melanjutkan.

## Langkah 2: Reboot dan masuk shell darurat

Reboot VM:

```bash
sudo systemctl reboot
```

Boot akan berhenti pada emergency mode dan meminta password root. Masukkan password root, lalu periksa penyebabnya:

```bash
mount -o remount,rw /
cat /etc/fstab
systemctl --failed
journalctl -xb -p err | tail -n 20
```

Anda akan melihat unit mount untuk `/mnt/data` dalam keadaan gagal karena UUID tidak ditemukan.

## Langkah 3: Perbaiki fstab dan boot ulang

Hapus baris UUID palsu, muat ulang systemd, lalu uji seluruh entri:

```bash
sed -i '/^UUID=00000000-0000-0000-0000-000000000000 \/mnt\/data xfs defaults 0 0$/d' /etc/fstab
systemctl daemon-reload
mount -a
echo "exit: $?"
```

Jika `mount -a` mengembalikan `exit: 0`, reboot:

```bash
reboot
```

Setelah boot normal, verifikasi:

```bash
systemctl get-default
findmnt /mnt/data || echo "/mnt/data tidak terpasang"
sudo mount -a
cat /proc/cmdline
```

`/mnt/data` tidak boleh terpasang karena direktorinya kosong dan entrinya sudah dihapus. `/proc/cmdline` tidak boleh memuat `systemd.unit=emergency.target`.

## Kriteria verifikasi

- Sistem boot normal tanpa prompt emergency mode.
- `grep -c '00000000-0000-0000-0000-000000000000' /etc/fstab` menampilkan `0`.
- `sudo mount -a` selesai dengan exit code 0.
- `systemctl --failed` tidak menampilkan unit mount yang gagal.
- `journalctl -b -p err` tidak menunjukkan kegagalan mount untuk `/mnt/data` pada boot terakhir.

## Pembersihan dan pemulihan

Pulihkan fstab asli, hapus mountpoint, lalu verifikasi:

```bash
sudo cp -a /root/fstab.bak /etc/fstab
sudo rm -f /root/fstab.bak
sudo rmdir /mnt/data
sudo systemctl daemon-reload
sudo mount -a
```

Anda juga dapat mengembalikan snapshot `sebelum-perbaikan-fstab`. Jika ada entri lain di fstab yang juga bermasalah, perbaiki satu per satu dengan membandingkan `lsblk -f` dan `blkid` sebelum reboot berikutnya.

Pelajaran terkait: [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot), [Memilih Target Boot](/system-administration/197-memilih-target-boot), dan [Lab: Mengontrol Proses Boot](/system-administration/203-lab-mengontrol-proses-boot).
