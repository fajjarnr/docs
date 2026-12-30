# fstab dan kompilasi kernel

Sistem sudah memiliki userland dan init, tetapi belum punya kernel yang bisa boot dan tabel filesystem yang memberi tahu init apa yang harus di-mount. Bab 10 buku LFS membahas `/etc/fstab`, kernel Linux 6.16.1, dan GRUB.

## Membuat `/etc/fstab`

`/etc/fstab` memberi tahu sistem file apa yang di-mount saat boot, di mana, dengan opsi apa, dan filesystem mana yang harus diperiksa. Contoh dari buku:

```ini
# Begin /etc/fstab

# file system  mount-point    type     options             dump  fsck
#                                                                order

/dev/<xxx>     /              <fff>    defaults            1     1
/dev/<yyy>     swap           swap     pri=1               0     0
proc           /proc          proc     nosuid,noexec,nodev 0     0
sysfs          /sys           sysfs    nosuid,noexec,nodev 0     0
devpts         /dev/pts       devpts   gid=5,mode=620      0     0
tmpfs          /run           tmpfs    defaults            0     0
devtmpfs       /dev           devtmpfs mode=0755,nosuid    0     0
tmpfs          /dev/shm       tmpfs    nosuid,nodev        0     0
cgroup2        /sys/fs/cgroup cgroup2  nosuid,noexec,nodev 0     0

# End /etc/fstab
```

Ganti `<xxx>` dengan partisi root, `<yyy>` dengan partisi swap, dan `<fff>` dengan tipe filesystem seperti `ext4`. Jika memakai UUID, gunakan `UUID=<uuid>` di kolom file system. Ambil UUID dengan `blkid` dari host atau chroot.

Enam kolom fstab:

1. **File system**: device, UUID, atau nama virtual filesystem.
2. **Mount point**.
3. **Type**: ext4, swap, proc, sysfs, devpts, tmpfs, cgroup2.
4. **Options**: misalnya `defaults`, `nosuid`, `nodev`, `noexec`.
5. **dump**: biasanya 0, tidak dipakai modern.
6. **fsck order**: 1 untuk root, 2 untuk filesystem lain, 0 untuk swap dan virtual filesystem.

Pastikan semua virtual filesystem di fstab cocok dengan mount yang dibuat bootscript. Jika `/boot` atau `/home` terpisah, tambahkan entri masing-masing.

## Mengonfigurasi kernel Linux 6.16.1

Kernel adalah komponen yang menghubungkan userland dengan perangkat keras. Buku memperingatkan bahwa konfigurasi kernel pertama adalah salah satu bagian tersulit LFS karena ada ribuan opsi. Tujuannya sederhana: sistem bisa boot dan login.

Langkah umum:

```bash
cd /usr/src/linux-6.16.1

make mrproper
make defconfig
make menuconfig
```

- `make mrproper` membersihkan konfigurasi dan hasil build lama. Jangan lupa menyimpan `.config` sebelum menjalankannya jika sudah punya konfigurasi.
- `make defconfig` memberi titik awal konfigurasi sesuai arsitektur.
- `make menuconfig` membuka antarmuka teks untuk menyesuaikan opsi.

Buku 12.4 menekankan opsi berikut agar sistem tidak gagal boot:

- Matikan **Compile the kernel with warnings as errors** (`WERROR`).
- Aktifkan **Pressure stall information tracking** (`PSI`), tanpa `PSI_DEFAULT_DISABLED`.
- Matikan **Enable kernel headers through /sys/kernel/kheaders.tar.xz** (`IKHEADERS`).
- Aktifkan **Control Group support** (`CGROUPS`) dan **Memory controller** (`MEMCG`).
- Matikan **Configure standard kernel features (expert users)** (`EXPERT`).
- Aktifkan **Build a relocatable kernel** (`RELOCATABLE`) dan **Randomize the address of the kernel image** (`RANDOMIZE_BASE`).
- Aktifkan **Stack Protector buffer overflow detection** (`STACKPROTECTOR`) dan **Strong Stack Protector** (`STACKPROTECTOR_STRONG`).
- Matikan **Support for uevent helper** (`UEVENT_HELPER`).
- Aktifkan **Maintain a devtmpfs filesystem to mount at /dev** (`DEVTMPFS`) dan **Automount devtmpfs at /dev** (`DEVTMPFS_MOUNT`).
- Aktifkan framebuffer sederhana (`SYSFB_SIMPLEFB`), DRM, dan framebuffer console (`FRAMEBUFFER_CONSOLE`).

Untuk sistem 64-bit, aktifkan `X86_X2APIC`, `PCI`, `PCI_MSI`, `IOMMU_SUPPORT`, dan `IRQ_REMAP` dalam urutan dependensi. Jika partisi root berada di NVMe, aktifkan `BLK_DEV_NVME` atau kernel tidak bisa membaca root.

Selain daftar wajib, pastikan driver untuk filesystem root (ext4) dan pengontrol disk target tersedia built-in atau di initramfs. LFS dasar umumnya tidak membuat initramfs, jadi driver yang dibutuhkan sebelum root di-mount sebaiknya dikompilasi ke kernel (`=y`). Driver jarang pakai bisa dibuat modul (`=m`), misalnya driver jaringan atau perangkat tertentu.

## Kompilasi dan pemasangan kernel

Setelah konfigurasi selesai:

```bash
make -j$(nproc)
make modules_install
cp -iv arch/x86/boot/bzImage /boot/vmlinuz-6.16.1-lfs-12.4
cp -iv System.map /boot/System.map-6.16.1
cp -iv .config /boot/config-6.16.1
```

Catatan:

- Jumlah job disesuaikan dengan RAM. Kernel bisa memakai memori besar.
- `make modules_install` memasang modul ke `/lib/modules/6.16.1` dan menjalankan `depmod`.
- Path `arch/x86/boot/bzImage` khusus arsitektur x86. Arsitektur lain memakai path berbeda; ikuti halaman buku.
- Nama file kernel di `/boot` harus berawalan `vmlinuz` agar kompatibel dengan konvensi boot.
- Simpan `System.map` untuk debugging dan `.config` untuk mereproduksi build atau mengubah konfigurasi.
- Firmware perangkat tertentu perlu disalin ke `/lib/firmware` dari paket `linux-firmware`. Tanpa firmware, driver jaringan atau GPU tertentu tidak berfungsi.

Jika mengubah konfigurasi kernel nanti, jangan langsung menjalankan `make mrproper` karena `.config` akan terhapus. Jalankan `make clean` atau simpan `.config` lebih dulu.

## Ringkasan

`/etc/fstab` menentukan mount saat boot, termasuk virtual filesystem yang dibutuhkan init. Kernel harus dikonfigurasi dengan dukungan filesystem root, pengontrol disk, devtmpfs, cgroup, dan opsi keamanan seperti stack protector. Setelah kernel dan modul terpasang, langkah terakhir adalah bootloader dan reboot.

Daftar periksa singkat:

- [ ] `/etc/fstab` sudah diisi dengan UUID atau device yang benar dan seluruh virtual filesystem.
- [ ] Konfigurasi kernel memenuhi daftar opsi wajib LFS 12.4.
- [ ] Driver filesystem root dan pengontrol disk tersedia saat boot.
- [ ] Kernel, `System.map`, dan `.config` tersimpan di `/boot`.
- [ ] Modul terpasang di `/lib/modules/6.16.1`; firmware yang dibutuhkan tersedia.
