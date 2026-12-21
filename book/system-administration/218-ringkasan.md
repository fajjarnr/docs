# Ringkasan

Bab ini membahas instalasi RHEL 9 dari perencanaan media sampai operasi VM. Anaconda menangani instalasi interaktif, Kickstart mengotomatisasi instalasi berulang, dan libvirt mengelola mesin virtual.

DVD biner RHEL 9 memuat Anaconda beserta seluruh repositori yang diperlukan, sehingga instalasi dapat berjalan tanpa repositori tambahan. Boot ISO juga memuat Anaconda, tetapi mengambil paket dari jaringan selama instalasi. Keduanya dapat memasang sistem pada server fisik maupun VM.

Kickstart melakukan instalasi tanpa pengawasan. Berkasnya dapat dibuat memakai laman Kickstart Generator atau dengan menyalin dan menyunting `/root/anaconda-ks.cfg` yang dihasilkan setiap instalasi. Sintaksnya diperiksa dengan `ksvalidator`, sedangkan perbedaan antarversi dapat dilihat dengan `ksverdiff`. Berkas disajikan lewat FTP, HTTP, NFS, USB, CD-ROM, atau disk lokal, lalu ditunjuk melalui parameter `inst.ks=LOCATION` pada baris boot.

Untuk virtualisasi, grup paket `Virtualization Host` menyediakan paket yang membuat sistem RHEL menjadi host KVM. `cockpit-machines` menambahkan menu Virtual Machines ke Cockpit. Persyaratan perangkat keras diperiksa dengan `virt-host-validate`, VM dibuat lewat `virt-install` atau web console, lalu dikelola dengan `virsh` dan alat grafis. Firmware OVMF untuk UEFI dan Secure Boot tersedia dalam paket `edk2-ovmf`.

## Checklist

- [ ] Saya dapat membedakan DVD biner dan boot ISO serta memilih media yang sesuai.
- [ ] Saya dapat merencanakan dan menjalankan instalasi RHEL 9 dengan Anaconda.
- [ ] Saya dapat menulis, memvalidasi, dan menyajikan Kickstart untuk satu VM.
- [ ] Saya dapat menyiapkan host virtualisasi dan memeriksa prasyaratnya.
- [ ] Saya dapat membuat dan mengelola VM KVM dengan `virt-install`, `virsh`, dan Cockpit.
- [ ] Saya dapat memverifikasi hasil instalasi setelah reboot.

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), dan [Pengenalan Container](/system-administration/219-pengenalan-container).
