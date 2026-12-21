# Strategi Menyelesaikan Lab Terpadu

Lab terpadu sengaja tidak menyebut topik yang bermasalah. Anda harus menemukan sendiri apakah masalahnya di storage, SELinux, firewall, layanan, atau container. Pelajaran ini membahas cara kerja yang bisa diulang untuk skenario seperti itu.

## Dari gejala ke verifikasi

Jangan mulai dengan mengubah konfigurasi. Kumpulkan bukti dari kondisi sekarang: status layanan, log, port, mount, dan kebijakan SELinux. Setelah bukti terkumpul, tulis satu hipotesis yang bisa diuji, lakukan perubahan sekecil mungkin untuk menguji hipotesis itu, lalu verifikasi hasilnya dari sisi klien atau pemeriksaan yang relevan.

Urutan kerja yang aman: catat gejala persisnya, jalankan perintah baca-saja, tentukan satu penyebab yang paling mungkin, siapkan rollback, baru ubah satu hal. Setelah setiap perubahan, ulangi pemeriksaan yang sama seperti sebelumnya agar Anda tahu apa yang berubah. Catat perintah dan output penting di file supaya laporan tidak bergantung pada ingatan.

## Urutan pemeriksaan lintas topik

Gunakan urutan dari lapisan bawah ke atas. Pertama, apakah filesystem terpasang dan punya ruang? Periksa `findmnt`, `df -h`, `lsblk`, dan `/etc/fstab`. Kedua, apakah layanan berjalan? Periksa `systemctl status`, `systemctl --failed`, dan `journalctl -u <layanan> -b`. Ketiga, apakah SELinux mengizinkan? Periksa `getenforce`, `ls -Zd` pada path yang dipakai, dan `ausearch -m avc -ts recent`. Keempat, apakah proses mendengarkan port yang benar dan firewall mengizinkan? Periksa `ss -tulpn`, `firewall-cmd --list-all`, dan uji dari klien lain. Terakhir, khusus container, periksa `podman ps -a`, `podman logs`, label volume `:Z`, dan port rootless.

Urutan ini penting karena gejala yang mirip bisa berasal dari lapisan berbeda. Halaman web yang gagal dibuka bisa disebabkan firewall, layanan mati, port salah, konteks SELinux salah, atau direktori web yang kosong. Mengubah firewall padahal masalahnya konteks SELinux hanya menambah perubahan yang nanti harus di-rollback. Pemeriksaan baca-saja aman dijalankan sebelum menyimpulkan.

Contoh output pemeriksaan lintas lapisan (nilai dapat berbeda):

```text
$ findmnt /srv/portal
TARGET      SOURCE                        FSTYPE OPTIONS
/srv/portal /dev/mapper/vgportal-lvportal xfs    rw,relatime

$ systemctl --failed
  UNIT LOAD ACTIVE SUB DESCRIPTION
0 loaded units listed.

$ ss -ltnp | grep 8080
LISTEN 0  511  0.0.0.0:8080  0.0.0.0:*  users:(("httpd",pid=1421,fd=4))

$ sudo ausearch -m avc -ts recent
<no matches>
```

| Gejala | Lapisan | Periksa dulu |
| --- | --- | --- |
| Mount hilang setelah reboot | Storage | `findmnt`, `df -h`, `/etc/fstab` |
| Layanan tidak aktif | systemd | `systemctl status`, `journalctl -u` |
| Halaman 403 | SELinux atau izin | `ls -Zd`, `ausearch -m avc` |
| Klien luar timeout | Firewall atau port | `ss -ltnp`, `firewall-cmd --list-all` |
| Container gagal jalan | Podman | `podman ps -a`, `podman logs`, label `:Z` |

Dasar tiap lapisan ada di [LVM dan XFS](/system-administration/111-lvm-dan-xfs), [firewalld Zone dan Service](/system-administration/130-firewalld-zone-dan-service), dan [Jaringan, Volume, dan Keamanan Podman](/system-administration/142-jaringan-volume-dan-keamanan-podman).

## Menyiapkan rollback

Sebelum perubahan berisiko, siapkan jalan kembali. Untuk VM lab, snapshot adalah cara tercepat. Untuk perubahan file, salin konfigurasi lama dengan nama yang jelas, misalnya `/etc/httpd/conf.d/portal.conf.bak`, dan catat perintah untuk mengembalikannya. Untuk perubahan firewall, ingat bahwa aturan `--permanent` baru berlaku setelah `--reload`; siapkan perintah `--remove-port` atau `--remove-service` yang setara. Untuk perubahan SSH dan firewall, pastikan Anda punya konsol VM karena aturan yang salah bisa mengunci akses SSH.

Catat titik rollback di laporan: apa yang diubah, bagaimana mengembalikannya, dan bagaimana membuktikan sistem kembali seperti semula. Bila perubahan tidak memberi hasil yang diharapkan, kembalikan dulu ke kondisi awal sebelum mencoba hipotesis berikutnya.

> [!WARNING]
> Perubahan firewall atau SSH dapat mengunci akses jarak jauh sebelum Anda sempat mengujinya. Selalu punya konsol VM, uji dari sesi kedua, dan jangan menonaktifkan SELinux atau firewalld sebagai cara cepat mempersempit masalah. Kembalikan perubahan yang tidak terbukti, bukan menumpuk perubahan baru di atasnya.

> [!TIP]
> Simpan output kondisi awal ke file bukti sebelum mengubah apa pun. Pola ini dilatih di [Guided Exercise 30: Latihan Terpadu RHEL](/system-administration/148-guided-exercise-30-review-2) dan [Lab 30: Skenario Server Produksi](/system-administration/149-lab-30-skenario-produksi).

## Pola kegagalan yang sering muncul

- Direktori web dipindah ke `/srv`, tetapi konteks SELinux masih salah. Gejalanya 403 dan AVC di audit log; solusinya `semanage fcontext` lalu `restorecon`, bukan mematikan SELinux.
- Layanan web dipindah ke port 8080, tetapi port belum diberi label `http_port_t` dan firewall belum membuka 8080.
- Entri `/etc/fstab` memakai nama disk yang berubah atau tanpa `nofail`, sehingga boot masuk emergency. Gunakan `UUID=` hasil `blkid` dan uji dengan `mount -a`.
- Container dijalankan dengan bind mount tanpa `:Z`, atau memakai port di bawah 1024 pada mode rootless. Periksa log container dan label direktori host.
- Aturan firewall hanya ditambahkan ke runtime tanpa `--permanent`, sehingga hilang setelah reboot, atau sebaliknya lupa `--reload`.
- Setelah reboot, layanan container user tidak menyala karena linger belum aktif atau `[Install]` tidak ada di Quadlet.

## Dokumentasi bukti

Laporan yang baik berisi lima bagian singkat: gejala, bukti (perintah dan output), perubahan yang dilakukan, verifikasi setelah perubahan, dan rencana rollback. Simpan output penting di file, misalnya `sudo firewall-cmd --list-all | tee bukti-firewall.txt`, dan jangan memasukkan password, hash, atau kunci privat ke laporan. Dengan begitu, orang lain bisa mengulang pemeriksaan Anda.

## Referensi cepat lintas bab

| Kebutuhan | Perintah utama | Pelajaran rujukan |
| --- | --- | --- |
| Layanan dan status boot | `systemctl status`, `systemctl --failed`, `systemctl enable --now` | [Konsep systemd dan Service](/system-administration/045-systemd-dan-service) |
| Log dan insiden | `journalctl -b`, `journalctl -u`, `journalctl -p err` | [Journald dan journalctl](/system-administration/090-journald-dan-journalctl) |
| Jaringan | `nmcli device status`, `nmcli connection show`, `ip route` | [NetworkManager dan nmcli](/system-administration/055-networkmanager-dan-nmcli) |
| Paket dan patch | `dnf install`, `dnf update`, `dnf needs-restarting -r` | [Manajemen Paket dengan DNF](/system-administration/060-manajemen-paket-dnf) |
| SELinux | `getenforce`, `ls -Z`, `ausearch -m avc`, `restorecon` | [Mode dan Context SELinux](/system-administration/105-selinux-mode-dan-context) |
| Firewall | `firewall-cmd --list-all`, `firewall-cmd --permanent --add-service` | [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service) |
| Storage LVM | `lsblk -f`, `pvs`, `vgs`, `lvs`, `xfs_growfs` | [LVM dan XFS](/system-administration/111-lvm-dan-xfs) |

## Checklist

- [ ] Gejala dicatat sebelum ada perubahan.
- [ ] Bukti baca-saja dikumpulkan dari tiap lapisan.
- [ ] Satu perubahan diuji dan diverifikasi sebelum perubahan berikutnya.
- [ ] Rollback disiapkan untuk setiap perubahan berisiko.
- [ ] Laporan memuat bukti, verifikasi, dan langkah rollback.

## Pembersihan dan pemulihan

Setelah laporan selesai, kembalikan VM lab ke snapshot sebelum skenario bila latihan dijalani dari awal, atau batalkan perubahan satu per satu dengan perintah yang dicatat pada [Menyiapkan rollback](#menyiapkan-rollback). Hapus aturan firewall, port, atau rich rule uji yang tidak diperlukan, kembalikan file konfigurasi dari salinan `.bak`, lalu verifikasi layanan kembali normal dengan `systemctl --failed`, `ss -tulpn`, dan `curl`. File bukti boleh disimpan sebagai referensi, tetapi jangan memuat password, hash, atau kunci privat. Pastikan tidak ada proses uji atau mount sementara yang tertinggal.

Pelajaran terkait: [Review 2: Keamanan dan Storage](/system-administration/145-review-2-keamanan-dan-storage), [Review 2: Instalasi, Container, dan Kesiapan](/system-administration/146-review-2-instalasi-dan-container), dan [Lab 30: Skenario Server Produksi](/system-administration/149-lab-30-skenario-produksi).
