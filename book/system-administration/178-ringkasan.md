# Ringkasan

SELinux adalah lapisan kontrol akses mandatory yang bekerja di atas izin Unix. Mode `enforcing` menegakkan kebijakan dan menolak akses yang tidak diizinkan, mode `permissive` hanya mencatat AVC, dan `disabled` tidak memuat kebijakan. Periksa mode dengan `getenforce` dan `sestatus`; gunakan `setenforce 0` dan `setenforce 1` hanya untuk perpindahan sementara, sedangkan mode permanen diatur di `/etc/selinux/config`.

Setiap objek memiliki context bertipe `user:role:type:level`. Baca context dengan `ls -Z`, `ps -Z`, dan `ss -Ztlnp`. File yang salah label dikembalikan dengan `restorecon`, direktori nonstandar didaftarkan dengan `semanage fcontext -a` sebelum `restorecon`, dan port diatur dengan `semanage port`. Ingat bahwa TCP `8080` sudah berlabel `http_cache_port_t`; gunakan `semanage port -m` untuk mengubahnya, dan `-a` hanya untuk port yang belum terdaftar.

Boolean mengaktifkan fitur kebijakan secara opsional melalui `setsebool`; opsi `-P` membuatnya permanen. Saat terjadi penolakan, baca AVC dengan `ausearch` dan `sealert`, pilih perbaikan paling sempit, dan gunakan `audit2allow` hanya sebagai pilihan terakhir yang ditinjau. Kembalikan SELinux ke enforcing setelah diagnosis.

## Checklist

- [ ] Mode SELinux diperiksa dan enforcing dipertahankan.
- [ ] Label file dan port diperbaiki dengan `restorecon` dan `semanage`.
- [ ] Boolean permanen hanya diaktifkan dengan alasan yang jelas.
- [ ] AVC dibaca sebelum mengubah kebijakan, dan perubahan dapat dikembalikan.

Pelajaran terkait: [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
