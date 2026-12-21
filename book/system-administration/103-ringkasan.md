# Ringkasan

Bab ini menutup pengelolaan perangkat lunak RHEL 9 dari pendaftaran sampai pembersihan. Sistem didaftarkan dengan `subscription-manager` agar repo resmi dapat diakses; pada Simple Content Access, status `Disabled` wajar selama konten tetap tersedia. Hak langganan juga mengatur kontrak dukungan dan entitlement yang dipakai sistem.

Perangkat lunak datang sebagai paket RPM. Perintah `rpm` mampu memeriksa database paket terpasang lewat `rpm -q`, `rpm -qi`, `rpm -ql`, `rpm -qf`, dan `rpm -V`, sekaligus memasang berkas RPM yang sudah diunduh. DNF menangani pencarian, pemasangan, pembaruan, penghapusan, riwayat transaksi, grup, dan module stream. Application Streams menyediakan satu repositori untuk beberapa versi aplikasi beserta dependensinya, sehingga versi bisa dipilih secara eksplisit.

Definisi repo berada di `/etc/yum.repos.d/`, dikelola dengan `subscription-manager repos` atau `dnf config-manager`, dan dibuktikan dengan `dnf repolist`. Repo lokal dibuat memakai `createrepo_c`, sedangkan verifikasi GPG tetap wajib di luar lab terisolasi: kunci publik diimpor lebih dulu, baru paket bertanda tangan dipasang. Setiap lab yang memasang paket uji harus diakhiri pembersihan atau pemulihan snapshot.

## Checklist

- [ ] Sistem terdaftar dan `dnf repolist` menampilkan repo resmi.
- [ ] Query RPM dipakai untuk memeriksa paket dan berkas sebelum perubahan.
- [ ] Transaksi DNF dan rencana reboot ditinjau sebelum sistem diperbarui.
- [ ] Repo hanya berasal dari sumber tepercaya dengan verifikasi GPG aktif.
- [ ] Paket uji dan perubahan lab dibersihkan atau dikembalikan ke snapshot.

Pelajaran terkait: [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat), [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
