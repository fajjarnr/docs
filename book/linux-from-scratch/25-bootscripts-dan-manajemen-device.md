# Bootscript dan manajemen device

Bab 9 buku LFS mengubah sistem yang sudah terpasang menjadi sistem yang bisa boot dan dikelola. Bagian awal membahas LFS-Bootscripts dan cara udev menangani device serta modul kernel.

## Memasang LFS-Bootscripts

LFS-Bootscripts-20250827 berisi skrip yang menjalankan tugas boot dan shutdown: mount filesystem, memeriksa integritas, mengaktifkan swap, menyetel jam, menyalakan jaringan, dan menjalankan daemon. Instalasinya sederhana:

```bash
make install
```

Paket ini memasang:

- Skrip utama di `/etc/rc.d/init.d/`, seperti `rc`, `mountvirtfs`, `udev`, `checkfs`, `mountfs`, `network`, `sysklogd`, `sendsignals`, `reboot`, dan `halt`.
- Direktori symlink `/etc/init.d` ke `/etc/rc.d/init.d`.
- Konfigurasi di `/etc/sysconfig`.
- Modul layanan jaringan di `/lib/services`, misalnya `ipv4-static`.
- Library fungsi di `/lib/lsb/init-functions`.

Skrip `rc` membaca `/etc/sysconfig/rc.site` untuk parameter opsional. Semua output bootscript juga dicatat ke `/run/var/bootlog` dan ditambahkan ke `/var/log/boot.log` di akhir boot.

## Cara kerja `rc` dan runlevel

Skrip `rc` menjalankan semua skrip di `/etc/rc.d/rcS.d` yang berawalan `S`, lalu skrip di `/etc/rc.d/rc?.d` sesuai runlevel. Di dalam direktori tersebut, link berawalan `S` memanggil skrip dengan argumen `start`, sedangkan link berawalan `K` memanggil `stop`. Dua digit angka setelah huruf menentukan urutan eksekusi.

Script asli ada di `/etc/rc.d/init.d/`. Link di `rc?.d` hanya menunjuk ke sana. Menambah layanan berarti membuat skrip di `/etc/rc.d/init.d/` lalu membuat symlink `S` dan `K` di direktori runlevel yang sesuai.

## Gambaran udev

Udev membuat node perangkat di `/dev` secara dinamis hanya untuk perangkat yang terdeteksi. Sebelum udev, sistem membuat ribuan node statis dengan `MAKEDEV`. Pendekatan itu boros dan tidak menangani hotplug.

Cara kerjanya:

1. Kernel mendeteksi perangkat. Driver yang terpasang atau dimuat mendaftarkan informasi ke `sysfs` dan node awal di `devtmpfs`.
2. Kernel mengirim `uevent` ke `udevd`.
3. `udevd` membaca aturan di `/usr/lib/udev/rules.d`, `/etc/udev/rules.d`, dan `/run/udev/rules.d`.
4. Berdasarkan aturan, udev bisa membuat symlink tambahan, mengubah pemilik atau izin node, dan menamai ulang perangkat.
5. Jika tidak ada aturan yang cocok, nama dan izin dari `devtmpfs` dibiarkan apa adanya.

Direktori aturan digabung dan diurutkan berdasarkan nama file. Untuk menimpa aturan bawaan, buat file di `/etc/udev/rules.d/` dengan nomor yang sama atau lebih awal, jangan mengedit file di `/usr/lib/udev/rules.d/`.

## Manajemen modul kernel

Driver yang dikompilasi sebagai modul dapat memiliki alias yang cocok dengan ID perangkat. Saat perangkat muncul, udev memakai `modprobe` dari Kmod untuk memuat modul yang sesuai.

Beberapa berkas konfigurasi penting:

- `/etc/modprobe.d/*.conf` untuk alias, opsi, dan blacklist modul.
- `/etc/sysconfig/modules` daftar modul yang dimuat saat boot oleh bootscript `modules`.
- `/usr/lib/udev/devices` untuk node perangkat statis yang perlu disalin udev.

Contoh blacklist modul:

```ini
# /etc/modprobe.d/blacklist.conf
blacklist forte
```

Modul yang di-blacklist masih bisa dimuat manual dengan `modprobe`. Gunakan `modinfo` untuk melihat alias dan informasi modul, dan `udevadm info` untuk memeriksa perangkat saat aturan udev tidak cocok.

## Penamaan perangkat jaringan

Udev menamai kartu jaringan berdasarkan data firmware atau karakteristik fisik, misalnya `enp5s0` atau `wlp3s0`. Nama ini stabil antar boot. Nama lama seperti `eth0` bergantung urutan deteksi dan bisa berubah jika perangkat ditambah atau diubah.

Jika Anda ingin nama tradisional `eth0`, tambahkan parameter kernel:

```text
net.ifnames=0
```

Parameter ini diletakkan di konfigurasi GRUB. Alternatif lain adalah membuat aturan udev kustom dengan skrip `/usr/lib/udev/init-net-rules.sh` yang menghasilkan `/etc/udev/rules.d/70-persistent-net.rules`. Pada mesin virtual, aturan ini kadang tidak stabil karena MAC address bisa berubah; pertimbangkan `net.ifnames=0` atau aturan berdasarkan bus/ slot.

## Masalah umum udev

- **Modul yang tidak diinginkan termuat.** Blacklist atau jangan bangun modul tersebut.
- **Aturan tidak cocok.** Buat aturan lebih spesifik menggunakan `udevadm info`.
- **Aturan tidak andal.** Bisa jadi masalah timing sysfs; tambahkan aturan tunggu atau perbaiki kernel.
- **Perangkat tidak muncul.** Pastikan driver built-in atau termuat. Untuk driver pihak ketiga yang tidak mengekspos data sysfs, buat node statis di `/usr/lib/udev/devices`.
- **Nama perangkat berubah setelah reboot.** Jangan bergantung pada nama kernel; buat symlink stabil berdasarkan atribut seperti serial atau ID perangkat.

## Ringkasan

Bootscript menyediakan urutan boot SysV dan direktori konfigurasi. Udev menangani node perangkat dinamis dan pemuatan modul berdasarkan aturan. Pahami lokasi aturan, konfigurasi modul, dan penamaan antarmuka jaringan agar konfigurasi bab 9 tidak salah alamat.

Daftar periksa singkat:

- [ ] LFS-Bootscripts terpasang dan `/etc/rc.d/init.d` berisi skrip boot.
- [ ] Saya memahami perbedaan aturan di `/usr/lib/udev/rules.d` dan `/etc/udev/rules.d`.
- [ ] Saya tahu cara memeriksa modul dengan `modinfo` dan perangkat dengan `udevadm info`.
- [ ] Saya memilih skema nama antarmuka jaringan yang dipakai konfigurasi jaringan.
- [ ] Saya memahami cara blacklist modul dan memuat modul saat boot.
