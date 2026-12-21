# Review Komprehensif

Review ini menggabungkan instalasi dan Kickstart, container, storage, SELinux, firewall, serta pemulihan boot dalam satu cara kerja yang bisa diulang. Tujuannya bukan menghafal perintah, melainkan membiasakan diri mengumpulkan bukti, menentukan lapisan yang bermasalah, lalu memverifikasi perubahan. Empat lab di akhir bab menguji boot, storage, keamanan, dan container secara terpisah namun memakai pola yang sama.

## Dari gejala ke verifikasi

Jangan mulai dengan mengubah konfigurasi. Kumpulkan bukti dari kondisi sekarang, tulis satu hipotesis yang bisa diuji, lakukan perubahan sekecil mungkin, lalu verifikasi hasilnya dari sisi klien atau pemeriksaan yang relevan. Urutan pemeriksaan dari lapisan bawah ke atas:

1. **Storage**: apakah filesystem terpasang dan punya ruang? Periksa `findmnt`, `df -h`, `lsblk`, dan `/etc/fstab`.
2. **Layanan**: apakah unit aktif? Periksa `systemctl status`, `systemctl --failed`, dan `journalctl -u <layanan> -b`.
3. **SELinux**: apakah akses diizinkan? Periksa `getenforce`, `ls -Zd`, dan `ausearch -m avc -ts recent`.
4. **Jaringan dan firewall**: apakah proses mendengarkan port yang benar dan firewalld mengizinkan? Periksa `ss -ltnp`, `firewall-cmd --list-all`, lalu uji dari klien lain.
5. **Container**: periksa `podman ps -a`, `podman logs`, label volume `:Z`, mode rootless, dan linger.

Gejala yang mirip bisa berasal dari lapisan berbeda. Halaman web yang gagal dibuka bisa disebabkan firewall, layanan mati, port salah, konteks SELinux salah, atau direktori kosong. Mengubah firewall padahal masalahnya konteks SELinux hanya menambah perubahan yang harus di-rollback.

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

Contoh output (nilai dapat berbeda):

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

Dengan Simple Content Access, `subscription-manager status` menampilkan `Overall Status: Disabled` dan pesan content access mode; itu normal selama sistem sudah terdaftar. Temukan minimal satu hal yang perlu diperbaiki dan perbaiki tanpa mematikan firewall atau SELinux.

## Menyiapkan rollback

Sebelum perubahan berisiko, siapkan jalan kembali. Untuk VM lab, snapshot adalah cara tercepat. Untuk file konfigurasi, salin versi lama dengan nama jelas, misalnya `/etc/httpd/conf.d/portal.conf.bak`, dan catat perintah pengembaliannya. Untuk firewall, ingat aturan `--permanent` baru berlaku setelah `--reload`; siapkan perintah `--remove-port` atau `--remove-service` yang setara. Untuk SSH dan firewall, pastikan konsol VM tersedia karena aturan yang salah dapat mengunci akses jarak jauh.

Catat di laporan: apa yang diubah, bagaimana mengembalikannya, dan bagaimana membuktikan sistem kembali normal. Jika perubahan tidak memberi hasil yang diharapkan, kembalikan dulu ke kondisi awal sebelum mencoba hipotesis berikutnya.

> [!WARNING]
> Perubahan firewall atau SSH dapat mengunci akses jarak jauh sebelum Anda sempat mengujinya. Siapkan konsol VM, uji dari sesi kedua, dan jangan menonaktifkan SELinux atau firewalld sebagai cara cepat mempersempit masalah.

## Pola kegagalan yang sering muncul

- Direktori web dipindah ke `/srv`, tetapi konteks SELinux masih salah. Gejalanya 403 dan AVC di audit log; solusinya `semanage fcontext` lalu `restorecon`, bukan mematikan SELinux.
- Layanan web dipindah ke port 8080 atau 8443, tetapi port belum berlabel `http_port_t` dan firewall belum membuka port tersebut.
- Entri `/etc/fstab` memakai nama disk yang berubah atau tanpa `nofail`, sehingga boot masuk emergency. Gunakan `UUID=` hasil `blkid` dan uji dengan `mount -a`.
- Container memakai bind mount tanpa `:Z`, atau port di bawah 1024 pada mode rootless. Periksa log container dan label direktori host.
- Aturan firewall hanya ditambahkan ke runtime tanpa `--permanent`, sehingga hilang setelah reboot, atau sebaliknya lupa `--reload`.
- Setelah reboot, layanan container user tidak menyala karena linger belum aktif atau `[Install]` tidak ada di Quadlet.

## Dokumentasi bukti

Laporan yang baik berisi lima bagian singkat: gejala, bukti (perintah dan output), perubahan yang dilakukan, verifikasi setelah perubahan, dan rencana rollback. Simpan output penting di file, misalnya `sudo firewall-cmd --list-all | tee bukti-firewall.txt`, dan jangan memasukkan password, hash, atau kunci privat ke laporan.

> [!TIP]
> Jalankan pemeriksaan baca-saja sebelum mengubah apa pun dan simpan outputnya. Pola ini dilatih di [Lab: Memperbaiki Boot dan Memelihara Server](/system-administration/230-lab-memperbaiki-boot-dan-memelihara-server), [Lab: Filesystem dan Storage](/system-administration/231-lab-filesystem-dan-storage), [Lab: Keamanan Server](/system-administration/232-lab-keamanan-server), dan [Lab: Menjalankan Container](/system-administration/233-lab-menjalankan-container).

## Checklist

- [ ] Gejala dicatat sebelum ada perubahan.
- [ ] Bukti baca-saja dikumpulkan dari tiap lapisan.
- [ ] Satu perubahan diuji dan diverifikasi sebelum perubahan berikutnya.
- [ ] Rollback disiapkan untuk setiap perubahan berisiko.
- [ ] Laporan memuat bukti, verifikasi, dan langkah rollback.

Pelajaran terkait: [Lab: Memperbaiki Boot dan Memelihara Server](/system-administration/230-lab-memperbaiki-boot-dan-memelihara-server), [Lab: Filesystem dan Storage](/system-administration/231-lab-filesystem-dan-storage), dan [Lab: Keamanan Server](/system-administration/232-lab-keamanan-server).
