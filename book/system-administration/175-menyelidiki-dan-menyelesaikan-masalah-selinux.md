# Menyelidiki dan Menyelesaikan Masalah SELinux

Penolakan SELinux bukan berarti layanan rusak. Sering kali SELinux justru bekerja benar dengan menghentikan tindakan yang tidak semestinya. Kunci diagnosisnya ada pada jejak audit: proses apa yang mencoba apa, pada objek berlabel apa. Pelajaran ini membaca jejak itu, menerjemahkannya, lalu memilih perbaikan paling sempit.

## Sebelum menyalahkan kebijakan

Kebijakan targeted terdiri dari aturan eksplisit. Satu entri mendefinisikan satu jenis proses berlabel, satu label sumber daya, dan satu tindakan yang diizinkan, misalnya system call, fungsi kernel, atau rutinitas pemrograman tertentu. Bila tidak ada entri untuk kombinasi proses, sumber daya, dan tindakan itu, akses ditolak dan percobaan dicatat beserta konteksnya.

RHEL menyediakan kebijakan targeted yang stabil untuk hampir setiap layanan dalam distribusi. Masalah akses pada layanan umum biasanya muncul karena layanan dikonfigurasi salah atau aplikasi baru memiliki kebijakan yang belum lengkap, bukan karena kebijakan bawaan cacat. Beberapa prinsip yang perlu dipegang:

- Kebanyakan penolakan menandakan SELinux sedang menahan tindakan yang tidak pantas.
- Menilai tindakan yang ditolak memerlukan pemahaman tentang perilaku normal layanan.
- Masalah paling umum adalah context yang salah pada file baru, hasil salinan, atau file yang dipindahkan.
- Context bisa diperbaiki bila aturan yang ada sudah menunjuk lokasi file itu.
- Fitur Boolean opsional didokumentasikan di halaman manual `_selinux`.
- Mengaktifkan Boolean biasanya juga memerlukan konfigurasi non-SELinux tambahan.
- Kebijakan SELinux tidak menggantikan atau melewati izin file maupun access control list.

Bila layanan umum gagal, langkah pertama adalah membaca halaman manual `_selinux`-nya untuk memastikan type context yang benar, lalu memeriksa atribut proses dan file yang terlibat.

## Jejak penolakan

Saat SELinux menolak tindakan, pesan Access Vector Cache (AVC) ditulis ke `/var/log/audit/audit.log`. Layanan troubleshooting dari paket `setroubleshoot-server` memantau kejadian AVC dan mengirim ringkasan ke `/var/log/messages`. Ringkasan memuat UUID unik yang dipakai `sealert -l UUID` untuk menampilkan laporan lengkap. Untuk melihat semua kejadian yang tersedia, gunakan `sealert -a /var/log/audit/audit.log`.

Pasang paketnya bila belum ada:

```bash
sudo dnf install -y setroubleshoot-server
sudo sealert -l "*"
sudo sealert -a /var/log/audit/audit.log
```

Contoh alur sederhana: sebuah file dibuat di `/root`, dipindahkan ke direktori konten Apache, lalu diminta lewat HTTP:

```bash
touch /root/mypage
mv /root/mypage /var/www/html
systemctl start httpd
curl http://localhost/mypage
```

```text
<title>403 Forbidden</title>
<p>You don't have permission to access this resource.</p>
```

Penolakan muncul di kedua berkas log. Perhatikan baris `/var/log/messages` yang menyarankan perintah `sealert -l` beserta UUID-nya:

```text
type=AVC msg=audit(1649249057.067:212): avc:  denied  { getattr } for  pid=2332 comm="httpd" path="/var/www/html/mypage" ino=9322502 scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:admin_home_t:s0 tclass=file permissive=0
SELinux is preventing /usr/sbin/httpd from getattr access on the file /var/www/html/mypage. For complete SELinux messages run: sealert -l 95f41f98-6b56-45bc-95da-ce67ec9a9ab7
```

## Membaca laporan sealert

`sealert` menjelaskan kejadian, proses yang terlibat, file yang diakses, serta tindakan yang dicoba dan ditolak. Ia juga memberi saran perbaikan label atau pembuatan kebijakan baru. Contoh potongan laporan:

```text
*****  Plugin restorecon (99.5 confidence) suggests   ************************
If you want to fix the label.
/var/www/html/mypage default label should be httpd_sys_content_t.
Then you can run restorecon.
Do
# /sbin/restorecon -v /var/www/html/mypage

*****  Plugin catchall (1.49 confidence) suggests   **************************
You can generate a local policy module to allow this access.
# ausearch -c 'httpd' --raw | audit2allow -M my-httpd
# semodule -X 300 -i my-httpd.pp

Source Context                system_u:system_r:httpd_t:s0
Target Context                unconfined_u:object_r:admin_home_t:s0
Target Objects                /var/www/html/mypage [ file ]
Hash: httpd,httpd_t,admin_home_t,file,getattr
```

Angka confidence menyatakan keyakinan plugin bahwa saran akan mengatasi penolakan, bukan jaminan bahwa saran itu tepat untuk kasus Anda. Bila file memang berada di lokasi yang salah, saran mengubah label atau membuat aturan baru bisa terdengar benar secara teknis tetapi keliru secara praktis. Perbaikan yang tepat adalah memindahkan atau mengganti nama file, lalu mengembalikan context yang benar.

Pada contoh di atas, file berada di lokasi yang tepat tetapi labelnya `admin_home_t`, bawaan `/root`. Bagian `Raw Audit Messages` berasal dari `audit.log`. Jalankan `restorecon /var/www/html/mypage`, atau `restorecon -R` pada direktori induk untuk banyak file.

## Mengekstrak AVC dengan ausearch

`ausearch` mencari kejadian AVC di `audit.log`. Opsi `-m` menentukan jenis pesan, sedangkan `-ts` memberi petunjuk waktu seperti `recent`:

```bash
sudo ausearch -m avc -ts recent
sudo ausearch -m AVC,USER_AVC,SELINUX_ERR,USER_SELINUX_ERR -ts recent -i
```

Contoh penolakan lain memperlihatkan tindakan `name_bind` pada `tcp_socket` dengan target `reserved_port_t`, yang berarti layanan mencoba memakai port yang belum diizinkan kebijakan.

## Memilih perbaikan paling sempit

Urutan yang aman: reproduksi masalah, baca AVC, tentukan jenis masalah, terapkan perubahan terkecil, lalu uji ulang. Perhatikan kolom `denied` untuk tindakan, `scontext` untuk domain proses, `tcontext` untuk label target, dan `tclass` untuk jenis objek.

```text
type=AVC msg=audit(1792560137.412:253): avc:  denied  { read } for  pid=2411 comm="httpd" name="index.html" scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:default_t:s0 tclass=file permissive=0
```

Dari AVC ini, `httpd_t` tidak diizinkan membaca file `default_t`. Perbaikannya adalah melabeli direktori dengan `semanage fcontext` lalu `restorecon`, bukan melonggarkan kebijakan. Untuk port, gunakan `semanage port`; untuk fitur opsional, cari Boolean dengan `getsebool -a`. `audit2why` menjelaskan aturan yang relevan, sedangkan `audit2allow` menyusun usulan izin:

```bash
sudo ausearch -m avc -ts recent | audit2why
sudo ausearch -m avc -ts recent | audit2allow -M myapp
cat myapp.te
```

Saran `sealert` sering menyebut `audit2allow` dan `semodule`, tetapi itu bukan langkah pertama. Pastikan tidak ada AVC baru setelah permintaan diuji ulang.

> [!WARNING]
> `setenforce 0` hanya untuk diagnosis jangka pendek. Selama permissive, akses terlarang tetap diizinkan dan hanya dicatat. Kembalikan ke enforcing setelah bukti dikumpulkan.

## Modul kustom sebagai pilihan terakhir

Bila aplikasi khusus tidak memiliki type atau Boolean yang sesuai, modul kustom dapat dibuat dari AVC. `audit2allow -M myapp` menghasilkan `myapp.te` dan `myapp.pp` di direktori kerja saat ini. Baca berkas `.te` sebelum memasangnya:

```bash
cat myapp.te
sudo semodule -i myapp.pp
sudo semodule -l | grep myapp
```

Aturan yang terlalu luas, misalnya akses ke seluruh `user_home_t` atau `etc_t`, dapat membuka data sensitif bagi banyak layanan. Pilih aturan paling sempit, uji di lab, dokumentasikan, dan hapus dengan `sudo semodule -r myapp` bila tidak lagi diperlukan.

> [!CAUTION]
> Jangan memasang keluaran `audit2allow` secara membabi buta dan jangan menonaktifkan SELinux untuk menyelesaikan satu layanan. Kebijakan kustom berlaku bagi seluruh sistem dan memerlukan tinjauan.

## Konsol web sebagai alternatif

Konsol web RHEL juga menyediakan alat troubleshooting. Pilih SELinux dari menu di sisi kiri. Jendela kebijakan menampilkan status enforcing saat ini, sementara bagian access control errors mencantumkan masalah yang sedang terjadi. Klik tanda `>` untuk melihat rincian kejadian, klik rincian solusi untuk saran, lalu klik Apply the solution bila setuju. Setelah perbaikan, kejadian tersebut hilang dari daftar; bila muncul pesan `No SELinux alerts`, berarti tidak ada masalah yang tersisa.

## Relabel dan verifikasi

Bila banyak label mencurigakan atau sistem sebelumnya memakai `disabled`, relabel seluruh filesystem mungkin diperlukan:

```bash
sudo touch /.autorelabel
sudo reboot
```

Proses ini berjalan saat boot dan bisa lama pada disk besar, jadi siapkan akses konsol. Setelah boot, periksa `getenforce`, ulangi skenario yang gagal, lalu cari AVC baru dengan `sudo ausearch -m avc -ts recent`. Bila tidak ada penolakan baru dan akses berhasil, perubahan selesai.

Rujukan lanjutan: halaman manual `sealert(8)`.

## Checklist

- [ ] AVC dibaca setelah masalah direproduksi, bukan sebelumnya.
- [ ] `scontext`, `tcontext`, `tclass`, dan jenis tindakan diidentifikasi.
- [ ] Nilai confidence pada saran `sealert` dipahami sebagai petunjuk, bukan kepastian.
- [ ] Label, port, atau Boolean dipilih sebelum `audit2allow`.
- [ ] Berkas `.te` pada modul kustom ditinjau sebelum dipasang.
- [ ] `getenforce` kembali `Enforcing` dan tidak ada AVC baru setelah perbaikan.

Pelajaran terkait: [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Guided Exercise: Troubleshooting SELinux](/system-administration/176-guided-exercise-troubleshooting-selinux).
