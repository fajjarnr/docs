# Ringkasan

Bab ini membahas instalasi RHEL 9 dari perencanaan sampai operasi VM. Anda mempraktikkan Anaconda untuk instalasi interaktif, Kickstart untuk instalasi berulang yang tervalidasi dengan `ksvalidator`, serta pembuatan dan pengelolaan VM KVM dengan `virt-install`, `virsh`, dan Cockpit.

Perintah dan konsep kunci:

- Verifikasi media dengan `sha256sum`, lalu atur storage, jaringan, hostname, dan user administratif di Anaconda.
- Kickstart memakai `#version=RHEL9`, direktif seperti `clearpart --drives=`, `part`, `logvol`, `%packages`, dan `%post --log --erroronfail`.
- Sajikan Kickstart lewat HTTP dengan `inst.ks=http://...` dan validasi dengan `ksvalidator -v RHEL9`.
- VM KVM dikelola libvirt: `virt-install`, `virsh list --all`, `virsh start`, `virsh console`, dan jaringan default `virbr0`.
- Setelah reboot, periksa `hostnamectl`, `getenforce`, `firewall-cmd --list-services`, dan `subscription-manager status`.

## Checklist

- [ ] Saya dapat merencanakan dan menjalankan instalasi RHEL 9 dengan Anaconda.
- [ ] Saya dapat menulis dan memvalidasi Kickstart untuk satu VM.
- [ ] Saya dapat membuat dan mengelola VM KVM dengan `virt-install` dan `virsh`.
- [ ] Saya dapat memverifikasi hasil instalasi setelah reboot.

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), dan [Pengenalan Container](/system-administration/219-pengenalan-container).
