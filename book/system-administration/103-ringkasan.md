# Ringkasan

Bab ini membahas pengelolaan paket software RHEL 9 dari registrasi sampai pembersihan. Sistem perlu didaftarkan dengan `subscription-manager` agar repositori resmi dapat diakses; pada SCA, status `Disabled` adalah normal selama konten tersedia. Paket diperiksa dengan query RPM seperti `rpm -q`, `rpm -qi`, `rpm -ql`, `rpm -qf`, dan `rpm -V`. DNF menangani pencarian, pemasangan, pembaruan, penghapusan, riwayat transaksi, grup, dan module stream. Repositori didefinisikan di `/etc/yum.repos.d/`, dikelola dengan `subscription-manager repos` atau `dnf config-manager`, dan diverifikasi dengan `dnf repolist`. Repo lokal dibuat memakai `createrepo_c`, sedangkan verifikasi GPG tetap wajib di lingkungan produksi.

## Checklist

- [ ] Sistem terdaftar dan `dnf repolist` menampilkan repo resmi.
- [ ] Query RPM dipakai untuk memeriksa paket dan file sebelum perubahan.
- [ ] Transaksi DNF dan rencana reboot ditinjau sebelum sistem diperbarui.
- [ ] Repo hanya berasal dari sumber tepercaya dengan verifikasi GPG aktif.
- [ ] Paket uji dan perubahan lab dibersihkan atau dikembalikan ke snapshot.

Pelajaran terkait: [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat), [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
