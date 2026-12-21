# Menginstal dan Mengonfigurasi Virtual Machine

VM KVM di RHEL 9 dikelola oleh libvirt dan dapat dibuat lewat `virt-install`, `virsh`, atau halaman Virtual Machines di Cockpit. Pelajaran ini membahas persiapan host, jaringan default, pembuatan VM, dan operasi harian.

## Virtualisasi di RHEL 9

KVM adalah modul kernel yang menyediakan virtualisasi hardware-assisted, QEMU meniru perangkat, dan libvirt menjadi lapisan manajemen. RHEL 9 memakai daemon libvirt modular, misalnya `virtqemud` untuk driver QEMU, menggantikan daemon `libvirtd` yang masih tersedia untuk kompatibilitas. Periksa dukungan virtualisasi pada CPU host:

```bash
lscpu | grep -i virtualization
lsmod | grep kvm
```

Jika CPU mendukung `VT-x` (Intel) atau `AMD-V` (AMD) dan virtualisasi diaktifkan di firmware, modul `kvm_intel` atau `kvm_amd` akan dimuat.

## Menyiapkan host dan jaringan

Pasang paket yang dibutuhkan, termasuk Cockpit untuk pengelolaan grafis:

```bash
sudo dnf install libvirt-daemon-kvm virt-install libvirt-client virt-viewer cockpit-machines
sudo systemctl enable --now cockpit.socket
```

Libvirt menyediakan jaringan NAT default `default` dengan bridge `virbr0` dan subnet `192.168.122.0/24`. Pastikan jaringan aktif dan otomatis menyala:

```bash
sudo virsh net-list --all
sudo virsh net-start default
sudo virsh net-autostart default
```

Contoh output (nilai dapat berbeda):

```text
$ sudo virsh net-list --all
 Name      State    Autostart   Persistent
--------------------------------------------
 default   active   yes         yes
```

Image disk VM disimpan di `/var/lib/libvirt/images` secara default. Pastikan ruang filesystem cukup sebelum membuat VM.

## Membuat VM dengan virt-install

Contoh membuat VM 2 GiB RAM, 2 vCPU, disk 20 GiB, dan boot dari ISO:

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

Sesuaikan `--os-variant` dengan hasil `osinfo-query os | grep -i rhel9`. `--noautoconsole` membuat perintah selesai tanpa membuka jendela konsol; sambungkan dengan `virt-viewer --connect qemu:///system vm1` atau lewat Cockpit di `https://<host>:9090` pada menu Virtual Machines. Untuk instalasi otomatis, tambahkan `--extra-args="inst.ks=http://192.0.2.1/ks/vm1.ks"` bersama `--location` atau boot ISO yang sama.

> [!TIP]
> Di Cockpit, buat VM lewat menu **Virtual Machines > Create VM**, pilih ISO atau URL instalasi, lalu isi memori, vCPU, dan disk. Cockpit memakai libvirt yang sama, jadi VM buatan `virt-install` muncul di sana dan sebaliknya.

## Operasi harian dengan virsh

```bash
sudo virsh list --all
sudo virsh start vm1
sudo virsh shutdown vm1
sudo virsh reboot vm1
sudo virsh dominfo vm1
sudo virsh console vm1
```

`virsh console` berguna saat jaringan VM belum berfungsi, tetapi hanya bekerja bila VM dikonfigurasi dengan konsol serial. `shutdown` meminta sistem tamu berhenti dengan rapi; `destroy` mematikan paksa dan berisiko merusak filesystem. Untuk menghapus VM beserta disknya:

```bash
sudo virsh undefine vm1 --remove-all-storage
```

> [!CAUTION]
> `virsh undefine --remove-all-storage` menghapus definisi VM dan seluruh disk virtualnya secara permanen. Pastikan nama VM benar dan data penting sudah dibackup atau di-snapshot.

VM juga bisa memakai storage pool libvirt, misalnya direktori lain di luar `/var/lib/libvirt/images`. Kelola pool dengan `virsh pool-list --all`, `virsh pool-define-as`, dan `virsh pool-start`. Untuk layanan yang berjalan di dalam VM, gunakan pola instalasi dan verifikasi yang sama seperti server fisik.

## Checklist

- [ ] CPU mendukung virtualisasi dan modul KVM termuat.
- [ ] Paket virtualisasi, Cockpit, dan jaringan default libvirt aktif.
- [ ] VM dibuat dengan memori, vCPU, disk, dan ISO yang sesuai.
- [ ] VM dapat diakses lewat konsol atau jaringan.
- [ ] Perintah `virsh` dasar dan risiko `undefine` dipahami.

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), dan [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).
