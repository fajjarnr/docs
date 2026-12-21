# Menginstal dan Mengonfigurasi Virtual Machine

Virtualisasi membagi satu mesin fisik menjadi beberapa virtual machine yang masing-masing menjalankan sistem operasi independen. Di RHEL 9, KVM adalah solusi virtualisasi penuh yang menjadi bagian dari kernel Linux standar dan dapat menjalankan tamu Windows maupun Linux. Pelajaran ini mencakup pilihan arsitektur VM, persiapan host, pembuatan VM, dan operasi harian.

Berbagai sistem tamu dapat berjalan di atas satu host melalui lapisan KVM:

```mermaid
flowchart LR
  VM1["VM RHEL 8"] --> KVM["KVM - hypervisor pada kernel Linux"]
  VM2["VM RHEL 7"] --> KVM
  VM3["VM Windows 10"] --> KVM
  KVM --> HW["Perangkat keras host"]
```

## KVM di ekosistem Red Hat

KVM dapat dikelola dari baris perintah dengan `virsh` maupun secara grafis lewat alat Virtual Machines di web console. Teknologi ini hadir di seluruh produk Red Hat:

- Mesin fisik yang menjalankan RHEL menyediakan KVM. RHEL biasanya menjadi host "tebal", yaitu sistem yang mendukung VM sekaligus menyediakan layanan, aplikasi, dan fungsi manajemen lain.
- Red Hat Virtualization (RHV) menawarkan antarmuka web terpusat untuk mengelola keseluruhan infrastruktur virtual, termasuk migrasi KVM, redundansi, dan high availability. RHV Hypervisor adalah RHEL yang disetel khusus hanya untuk menyediakan dan mendukung VM.
- Red Hat OpenStack Platform (RHOSP) menjadi landasan untuk membangun, menerapkan, dan menskalakan cloud publik maupun privat.
- Red Hat OpenShift Virtualization memakai komponen RHV untuk menjalankan container di bare metal.

Pada sistem dengan SELinux aktif, sVirt mengisolasi tamu dan hypervisor. Setiap proses VM diberi label dan level unik, sedangkan berkas disk virtualnya mendapat label yang cocok.

Secara internal, KVM adalah modul kernel untuk virtualisasi yang dibantu perangkat keras, QEMU meniru perangkat, dan libvirt menjadi lapisan manajemen. RHEL 9 memakai daemon libvirt modular seperti `virtqemud` untuk driver QEMU; daemon `libvirtd` tetap tersedia untuk kompatibilitas.

```bash
lscpu | grep -i virtualization
lsmod | grep kvm
```

KVM memerlukan prosesor Intel dengan ekstensi VT-x dan Intel 64, atau prosesor AMD dengan AMD-V dan AMD64. Untuk memeriksa seluruh prasyarat secara menyeluruh, gunakan `virt-host-validate`.

## Tipe mesin dan firmware

Ada dua tipe mesin utama untuk memasang sistem tamu. Tipe i440FX adalah yang lebih lama dan menyediakan bridge ISA dan PCI, pengontrol IDE, serta adapter VGA dan Ethernet. Tipe Q35 adalah yang lebih baru dan sebaiknya dipakai pada sebagian besar kasus karena mendukung antarmuka PCIe dan SATA serta memiliki pengontrol SM Bus.

Dukungan UEFI dan Secure Boot untuk VM disediakan oleh Open Virtual Machine Firmware (OVMF) yang tersedia dalam paket `edk2-ovmf` sejak RHEL 8.

Untuk daftar sistem tamu yang didukung RHV, RHOSP, dan OpenShift Virtualization, rujuk artikel Certified Guest Operating Systems di portal pelanggan Red Hat.

## Menyiapkan host virtualisasi

Pasang grup paket `Virtualization Host` untuk mengubah sistem RHEL menjadi host virtualisasi:

```bash
dnf group list | grep -i virt
dnf group info "Virtualization Host"
sudo dnf group install "Virtualization Host"
```

Grup ini adalah environment group bertanda minimal host virtualization. Komponen wajibnya meliputi Base, Core, Standard, Virtualization Hypervisor, dan Virtualization Tools. Komponen opsionalnya antara lain Debugging Tools, Network File System Client, Remote Management for Linux, dan Virtualization Platform.

Periksa hasilnya dengan `virt-host-validate`:

```text
QEMU: Checking for hardware virtualization                            : PASS
QEMU: Checking if device /dev/kvm exists                              : PASS
QEMU: Checking if device /dev/kvm is accessible                       : PASS
QEMU: Checking if device /dev/vhost-net exists                        : PASS
QEMU: Checking if device /dev/net/tun exists                          : PASS
QEMU: Checking for cgroup 'cpu' controller support                    : PASS
QEMU: Checking for cgroup 'cpuacct' controller support                : PASS
QEMU: Checking for cgroup 'cpuset' controller support                 : PASS
QEMU: Checking for cgroup 'memory' controller support                 : PASS
QEMU: Checking for cgroup 'devices' controller support                : PASS
QEMU: Checking for cgroup 'blkio' controller support                  : PASS
QEMU: Checking for device assignment IOMMU support                    : PASS
QEMU: Checking for secure guest support                               : PASS
```

Sistem harus lulus seluruh pemeriksaan untuk beroperasi sebagai host KVM.

Untuk pengelolaan grafis, pasang `cockpit-machines` yang menambahkan menu Virtual Machines ke web console, lalu aktifkan soket Cockpit:

```bash
sudo dnf install cockpit-machines
sudo systemctl enable --now cockpit.socket
```

Buka `https://<host>:9090` dan masuk ke web console. Bila ini pertama kalinya setelah memasang plugin, reboot sistem agar virtualisasi libvirt dimulai.

## Jaringan dan storage

Libvirt menyediakan jaringan NAT default bernama `default` dengan bridge `virbr0` dan subnet `192.168.122.0/24`. Pastikan jaringan aktif dan otomatis menyala:

```bash
sudo virsh net-list --all
sudo virsh net-start default
sudo virsh net-autostart default
```

```text
 Name      State    Autostart   Persistent
--------------------------------------------
 default   active   yes         yes
```

Berkas image disk VM disimpan di `/var/lib/libvirt/images` secara default. VM juga dapat memakai storage pool libvirt lain, misalnya direktori di luar lokasi tersebut. Kelola pool dengan `virsh pool-list --all`, `virsh pool-define-as`, dan `virsh pool-start`. Pastikan ruang filesystem cukup sebelum membuat VM.

## Membuat VM dari baris perintah

Pasang paket `virt-install`, lalu buat VM dari ISO, NFS, HTTP, atau FTP. Contoh berikut membuat VM dengan 2 GiB RAM, 2 vCPU, disk 20 GiB, dan boot dari ISO:

```bash
sudo virt-install \
  --name=vm1 \
  --memory=2048 \
  --vcpus=2 \
  --disk path=/var/lib/libvirt/images/vm1.qcow2,size=20,format=qcow2 \
  --cdrom=/var/lib/libvirt/images/rhel-9-x86_64-dvd.iso \
  --os-variant=rhel9.0 \
  --network network=default \
  --graphics vnc,listen=127.0.0.1 \
  --noautoconsole
```

Contoh lebih ringkas dari referensi memakai `--os-type linux` dan `--disk size=40`. Sesuaikan `--os-variant` dengan hasil `osinfo-query os | grep -i rhel9`. Opsi `--noautoconsole` membuat perintah selesai tanpa membuka jendela konsol; sambungkan dengan `virt-viewer --connect qemu:///system vm1`. Untuk instalasi otomatis, tambahkan `--extra-args="inst.ks=http://192.0.2.1/ks/vm1.ks"` bersama `--location` atau boot ISO yang sama.

> [!TIP]
> Di Cockpit, buat VM lewat menu **Virtual Machines > Create VM**. Kolom Name menetapkan nama domain, yang tidak sama dengan hostname yang diberikan saat instalasi. Installation type memilih sumber media: sistem berkas lokal, URL HTTPS, FTP, NFS, atau PXE. Installation source berisi jalur sumbernya. Operating system menentukan emulasi perangkat keras yang kompatibel. Storage menentukan volume baru atau volume yang sudah ada, dengan Size sebagai ukuran disk baru. Memory menentukan jumlah RAM, dan Immediately start VM menentukan apakah VM langsung menyala setelah Create. Klik Create, lalu Install untuk memulai pemasangan sistem; konsol VM akan ditampilkan.

VM buatan `virt-install` muncul di Cockpit dan sebaliknya, karena keduanya memakai libvirt yang sama.

## Operasi harian dengan virsh

Paket `libvirt-client` menyediakan `virsh` untuk mengelola VM dari baris perintah:

```bash
sudo virsh list --all
sudo virsh start vm1
sudo virsh shutdown vm1
sudo virsh reboot vm1
sudo virsh dominfo vm1
sudo virsh console vm1
```

`virsh console` berguna saat jaringan VM belum berfungsi, tetapi hanya bekerja bila VM dikonfigurasi dengan konsol serial. `shutdown` meminta sistem tamu berhenti dengan rapi, sedangkan `destroy` mematikan paksa dan berisiko merusak filesystem. Untuk menghapus VM beserta disknya:

```bash
sudo virsh undefine vm1 --remove-all-storage
```

> [!CAUTION]
> `virsh undefine --remove-all-storage` menghapus definisi VM dan seluruh disk virtualnya secara permanen. Pastikan nama VM benar dan data penting sudah dibackup atau di-snapshot.

Untuk layanan yang berjalan di dalam VM, gunakan pola instalasi dan verifikasi yang sama seperti server fisik.

## Checklist

- [ ] CPU mendukung virtualisasi dan `virt-host-validate` lolos seluruh pemeriksaan.
- [ ] Grup `Virtualization Host`, paket `cockpit-machines`, dan jaringan default libvirt aktif.
- [ ] Tipe mesin Q35 dan paket `edk2-ovmf` dipahami saat memilih firmware.
- [ ] VM dibuat dengan memori, vCPU, disk, dan ISO yang sesuai lewat `virt-install` atau Cockpit.
- [ ] VM dapat diakses lewat konsol atau jaringan, dan perintah `virsh` dasar serta risiko `undefine` dipahami.

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), dan [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).
