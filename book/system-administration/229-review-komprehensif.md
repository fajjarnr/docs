# Review Komprehensif

Review ini menyatukan materi Red Hat System Administration II menjadi satu kebiasaan kerja: kumpulkan bukti, tentukan lapisan yang bermasalah, ubah seminimal mungkin, lalu verifikasi dari sisi yang relevan. Tujuannya bukan menghafal perintah. Empat lab di akhir bab menguji boot, storage, keamanan server, dan container secara terpisah, tetapi semuanya memakai pola yang sama.

## Peta materi yang direview

Sebelum mengerjakan lab, pastikan setiap topik berikut sudah terasa akrab. Bila ada yang masih kabur, ulangi bagiannya sebelum mencoba teka-teki lab.

- Produktivitas command line: fitur lanjutan Bash, skrip, dan utilitas RHEL. Pakai `for` untuk pekerjaan berulang, baca kode keluar, jalankan uji dengan operator, dan susun percabangan `if`. Buat regex, terapkan dengan `grep` pada berkas maupun pada data yang dipipe.
- Penjadwalan: jalankan perintah sekali di masa depan, buat jadwal berulang lewat `crontab` pengguna dan `crontab` sistem beserta direktorinya, serta aktifkan atau nonaktifkan systemd timer. Timer juga dipakai untuk membersihkan berkas sementara.
- Log dan waktu: pahami arsitektur logging RHEL, baca syslog, telusuri journal, dan simpan journal agar tetap ada setelah reboot. Jaga sinkronisasi lewat NTP dan atur zona waktu agar cap waktu log tidak menyesatkan.
- Arsip dan transfer: buat dan ekstrak arsip `tar`, kirim atau ambil berkas lewat SSH, serta sinkronkan direktori lokal dengan salinan jarak jauh secara aman.
- Performa: pilih profil `tuned`, lalu naikkan atau turunkan prioritas proses dengan `nice` dan `renice`.
- SELinux: jelaskan cara melindungi sumber daya, ubah mode berjalan dan mode bawaan, kelola aturan konteks dengan `semanage fcontext` dan `restorecon`, aktifkan Boolean dengan `setsebool`, cek nilai persisten lewat `semanage boolean -l`, baca halaman man yang diakhiri `_selinux`, dan gunakan `sealert` saat melakukan troubleshooting.
- Storage dasar: buat partisi, format dengan filesystem, pasang, dan kelola swap sebagai tambahan memori fisik.
- Tumpukan storage: kenali komponen LVM, buat volume logis, tampilkan informasi komponennya, dan telusuri lapisan yang menyusun tumpukan storage.
- Storage jaringan: baca informasi ekspor NFS, siapkan titik mount, pasang lewat `mount` atau `/etc/fstab`, lepas dengan `umount`, dan manfaatkan automounter dengan peta langsung maupun tidak langsung.
- Proses boot: pahami rangkaian boot, tetapkan target bawaan, boot ke target lain, reset kata sandi root yang hilang, dan perbaiki konfigurasi atau kerusakan filesystem yang menghentikan boot.
- Keamanan jaringan: terima atau tolak koneksi dengan aturan `firewalld` dan pastikan port memiliki tipe SELinux yang sesuai agar layanan boleh mengikatnya.
- Instalasi: pasang RHEL di server, pahami konsep dan arsitektur Kickstart, buat berkas lewat Kickstart Generator, sunting dengan editor teks, periksa sintaks dengan `ksvalidator`, publikasikan ke installer, lakukan instalasi jaringan, dan buat VM lewat web console.
- Container: jelaskan konsep dan teknologi pembentuknya, tarik image dan jalankan container dengan Podman, autentikasi ke registry jarak jauh, lalu kelola siklus hidupnya.

## Dari gejala ke verifikasi

Jangan mulai dengan mengubah konfigurasi. Catat kondisi sekarang, rumuskan satu hipotesis yang bisa diuji, lakukan perubahan sekecil mungkin, lalu verifikasi dari klien atau pemeriksaan yang tepat. Urutan pemeriksaan dari lapisan bawah ke atas:

1. **Storage**: apakah filesystem terpasang dan masih punya ruang? Periksa `findmnt`, `df -h`, `lsblk`, dan `/etc/fstab`.
2. **Layanan**: apakah unit aktif? Periksa `systemctl status`, `systemctl --failed`, dan `journalctl -u <layanan> -b`.
3. **SELinux**: apakah akses diizinkan? Periksa `getenforce`, `ls -Zd`, dan `ausearch -m avc -ts recent`, lalu minta penjelasan dengan `sealert` bila perlu.
4. **Jaringan dan firewall**: apakah proses mendengarkan port yang benar dan firewalld mengizinkannya? Periksa `ss -ltnp`, `firewall-cmd --list-all`, lalu uji dari klien lain.
5. **Container**: periksa `podman ps -a`, `podman logs`, label volume `:Z`, mode rootless, dan linger.

Gejala yang sama bisa berasal dari lapisan berbeda. Halaman web yang gagal dibuka mungkin disebabkan firewall, layanan mati, port salah, konteks SELinux salah, atau direktori yang kosong. Mengubah firewall padahal masalahnya ada di konteks SELinux hanya menambah perubahan yang nantinya harus dikembalikan.

## Memeriksa kesiapan server

Ambil satu VM hasil instalasi dan jalankan pemeriksaan baca-saja:

```bash
hostnamectl
sudo subscription-manager status
getenforce
sudo firewall-cmd --list-all
systemctl --failed
df -h
podman ps -a
sudo journalctl -p err -b --no-pager
```

```text
$ getenforce
Enforcing
$ systemctl --failed --no-legend | wc -l
0
$ sudo firewall-cmd --list-all
public (active)
  target: default
  interfaces: eth0
  services: cockpit dhcpv6-client ssh
  ports: 8443/tcp
  rich rules:
```

Dengan Simple Content Access, `subscription-manager status` menampilkan `Overall Status: Disabled` dan pesan content access mode. Itu wajar selama sistem sudah terdaftar. Temukan minimal satu hal yang perlu diperbaiki, lalu perbaiki tanpa mematikan firewall atau SELinux.

## Menyiapkan rollback

Sebelum perubahan berisiko, siapkan jalan kembali. Untuk VM lab, snapshot adalah cara tercepat. Untuk berkas konfigurasi, salin versi lama dengan nama yang jelas, misalnya `/etc/httpd/conf.d/portal.conf.bak`, dan catat perintah pengembaliannya. Aturan firewall `--permanent` baru berlaku setelah `--reload`, jadi siapkan pula perintah `--remove-port` atau `--remove-service` yang setara. Untuk SSH dan firewall, pastikan konsol VM tersedia karena aturan yang salah dapat mengunci akses jarak jauh.

Tulis di laporan apa yang diubah, bagaimana mengembalikannya, dan bagaimana membuktikan sistem sudah normal. Bila perubahan tidak memberi hasil yang diharapkan, kembalikan ke kondisi awal sebelum menguji hipotesis berikutnya.

> [!WARNING]
> Perubahan firewall atau SSH dapat mengunci akses jarak jauh sebelum Anda sempat mengujinya. Siapkan konsol VM, uji dari sesi kedua, dan jangan menonaktifkan SELinux atau firewalld hanya untuk mempersempit masalah.

## Pola kegagalan yang sering muncul

- Direktori web dipindah ke `/srv`, tetapi konteks SELinux masih salah. Gejalanya 403 dan AVC di log audit. Perbaikannya `semanage fcontext` lalu `restorecon`, bukan mematikan SELinux.
- Layanan web dipindah ke port 8080 atau 8443, tetapi port belum berlabel `http_port_t` dan firewall belum membukanya.
- Entri `/etc/fstab` memakai nama disk yang berubah atau tanpa `nofail`, sehingga boot masuk emergency. Gunakan `UUID=` dari `blkid` dan uji dengan `mount -a`.
- Container memakai bind mount tanpa `:Z`, atau port di bawah 1024 pada mode rootless. Periksa log container dan label direktori host.
- Aturan firewall hanya ditambahkan ke runtime tanpa `--permanent`, sehingga hilang setelah reboot, atau sebaliknya lupa `--reload`.
- Setelah reboot, layanan container user tidak menyala karena linger belum aktif atau `[Install]` tidak ada di Quadlet.

## Dokumentasi bukti

Laporan yang rapi berisi lima bagian singkat: gejala, bukti berupa perintah dan keluarannya, perubahan yang dilakukan, verifikasi setelah perubahan, dan rencana rollback. Simpan output penting ke berkas, misalnya `sudo firewall-cmd --list-all | tee bukti-firewall.txt`, dan jangan memasukkan password, hash, atau kunci privat ke laporan.

> [!TIP]
> Jalankan pemeriksaan baca-saja sebelum mengubah apa pun dan simpan hasilnya. Pola ini dilatih di [Lab: Memperbaiki Boot dan Memelihara Server](/system-administration/230-lab-memperbaiki-boot-dan-memelihara-server), [Lab: Filesystem dan Storage](/system-administration/231-lab-filesystem-dan-storage), [Lab: Keamanan Server](/system-administration/232-lab-keamanan-server), dan [Lab: Menjalankan Container](/system-administration/233-lab-menjalankan-container).

## Checklist

- [ ] Gejala dicatat sebelum ada perubahan.
- [ ] Bukti baca-saja dikumpulkan dari tiap lapisan.
- [ ] Satu perubahan diuji dan diverifikasi sebelum perubahan berikutnya.
- [ ] Rollback disiapkan untuk setiap perubahan berisiko.
- [ ] Laporan memuat bukti, verifikasi, dan langkah rollback.

Pelajaran terkait: [Lab: Memperbaiki Boot dan Memelihara Server](/system-administration/230-lab-memperbaiki-boot-dan-memelihara-server), [Lab: Filesystem dan Storage](/system-administration/231-lab-filesystem-dan-storage), dan [Lab: Keamanan Server](/system-administration/232-lab-keamanan-server).
