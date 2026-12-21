# Apa Itu Linux?

Sebelum mengelola server, ada baiknya tahu apa yang sebenarnya Anda pasang. Linux bukan satu program tunggal: ada kernel di tengah, kumpulan program di sekitarnya, dan distribusi yang merangkai semuanya menjadi sistem yang bisa di-boot. Red Hat Enterprise Linux (RHEL) adalah salah satu rangkaian seperti itu, dengan jalur pengembangan yang panjang sebelum paketnya sampai ke server produksi.

## Kernel dan userspace

Kernel adalah inti sistem operasi. Dialah yang berbicara langsung ke CPU, memori, disk, kartu jaringan, dan perangkat lain, sekaligus mengatur proses mana yang boleh memakai sumber daya. Program biasa tidak menyentuh perangkat keras secara bebas; mereka meminta layanan kernel lewat system call.

Di atas kernel berjalan userspace: pustaka GNU C, shell Bash, coreutils, systemd, server web, dan aplikasi lain. Semua itu dikompilasi dan dikirim sebagai paket perangkat lunak. Istilah "Linux" sering dipakai untuk keseluruhan tumpukan ini, meskipun secara teknis kernel saja yang bernama Linux.

Dalam RHEL 9, tumpukannya terlihat seperti ini:

- Kernel Linux 5.14 sebagai fondasi.
- glibc, Bash, dan utilitas dasar untuk interaksi sehari-hari.
- systemd untuk unit, layanan, target boot, dan journal.
- RPM sebagai format paket, DNF untuk mengambil dan memasang paket.
- SELinux dan firewalld sebagai lapisan keamanan akses dan jaringan.

Repositori dibagi menjadi BaseOS dan AppStream. BaseOS membawa komponen sistem operasi inti yang cenderung stabil. AppStream menampung aplikasi, runtime bahasa, database, web server, dan aliran versi yang perlu dipilih secara eksplisit.

## Kenapa Linux dipelajari

Linux ada di banyak tempat yang tidak terlihat pengguna awam. Situs belanja, mesin kasir, bursa saham, smart TV, sistem hiburan pesawat, dan sebagian besar supercomputer tercepat memakainya. Cloud publik maupun privat hampir selalu menyediakan image Linux, dan container modern dibangun di atasnya.

Bagi administrator, alasan praktisnya lebih sederhana: Anda akan bekerja bersama sistem Linux entah Anda mengelolanya langsung, mengembangkan aplikasi yang berjalan di atasnya, atau berpindah dari lingkungan Windows yang harus saling beroperasi. Linux juga dipakai di perangkat mobile dan IoT, sehingga kemampuan ini membuka pilihan karier yang lebih luas.

Tiga sifat yang sering disebut orang ketika ditanya mengapa Linux menarik:

- Kode sumbernya terbuka, sehingga cara kerja program bisa dibaca dan diubah.
- Command line adalah bagian dari desain awal, bukan tambahan belakangan. Semua tugas administrasi bisa ditulis sebagai perintah, lalu diotomatisasi.
- Sistemnya modular. Komponen bisa diganti atau dibuang, sehingga hasilnya bisa berupa workstation lengkap maupun appliance yang sangat kecil.

## Open source dan lisensinya

Perangkat lunak open source menyertakan source code, yaitu instruksi yang dibaca manusia untuk membangun program. Hak cipta tetap melekat pada kode sejak dibuat; pemegang hak yang menentukan syarat penyalinan dan distribusinya. Lisensi open source memberi izin menjalankan, membaca, mengubah, mengompilasi, dan membagikan kembali kode tanpa biaya royalti.

Model sebaliknya disebut perangkat lunak proprieter: source code hanya terlihat oleh pembuatnya, dan pengguna umumnya hanya boleh menjalankan programnya. Open source tidak berarti gratis atau tanpa bisnis. Vendor seperti Red Hat justru menjual dukungan untuk perangkat lunak yang tetap terbuka.

Manfaat yang dirasakan pengguna antara lain:

- Kontrol: perilaku kode bisa diperiksa dan diperbaiki.
- Pembelajaran: kode nyata menjadi bahan belajar.
- Keamanan: bagian sensitif bisa diaudit tanpa menunggu pengembang asli.
- Keberlanjutan: proyek tidak berhenti ketika satu pengembang pergi.

Ada dua keluarga lisensi yang perlu dikenal. Lisensi copyleft, seperti GPL dan LGPL, mewajibkan turunan tetap dibagikan dengan kebebasan yang sama. Lisensi permisif, seperti MIT/X11, BSD, dan Apache 2.0, memberi kebebasan lebih besar untuk memakai ulang kode, termasuk di produk proprieter, asalkan pemberitahuan hak cipta dan lisensi dipertahankan.

Pengembangan open source masa kini sebagian besar dilakukan oleh programmer profesional yang dibayar perusahaan, berdampingan dengan kontributor sukarela dan komunitas akademik.

## Dari kernel menjadi distribusi

Distribusi Linux adalah sistem operasi siap pasang yang terdiri dari kernel, pustaka, dan program userspace. Linus Torvalds merilis kernel mirip UNIX pada 1991 di bawah lisensi GPL. Kernel itu kemudian dipasangkan dengan utilitas dari proyek GNU, antarmuka grafis X Window System, serta komponen lain seperti server mail Sendmail dan web server Apache.

Tugas awalnya yang berat: merakit potongan dari banyak sumber menjadi satu sistem yang konsisten. Distribusi modern menyelesaikannya dengan menyediakan image instalasi, paket yang sudah diuji, dan mekanisme pembaruan. Ukuran distribusi bisa sangat kecil untuk tujuan khusus, atau membawa ribuan program untuk penggunaan umum. Penyedia distribusi juga berperan dalam perawatan paket dan dukungan.

## Siapa itu Red Hat?

Red Hat dikenal luas lewat keterlibatannya dalam komunitas Linux dan distribusi RHEL, tetapi jangkauannya lebih jauh. Perusahaan ini juga aktif di komunitas open source lain, termasuk proyek middleware yang berpusat pada komunitas pengembang JBoss. Selain itu, Red Hat menyediakan solusi virtualisasi, teknologi cloud seperti OpenStack dan OpenShift, serta proyek penyimpanan berbasis perangkat lunak Ceph dan Gluster.

## Jalur dari Fedora ke RHEL

Red Hat tidak menulis RHEL dari nol. Perusahaan berkontribusi ke proyek hulu, mengintegrasikan hasilnya ke Fedora, lalu menstabilisasi CentOS Stream sebelum paket masuk ke RHEL.

- Fedora adalah proyek komunitas yang bergerak cepat. Rilis besar muncul sekitar setiap enam bulan dan didukung kurang lebih satu tahun. Di sini fitur baru diuji, bukan dijamin stabil bertahun-tahun.
- EPEL adalah repositori komunitas dari SIG Fedora yang menyediakan paket tambahan untuk RHEL. EPEL Next ditujukan untuk paket yang dibangun terhadap CentOS Stream. Paket EPEL tidak termasuk dukungan Red Hat.
- CentOS Stream adalah hulu langsung RHEL. Perubahannya masuk lebih awal dan terbuka untuk kontribusi, dengan build harian yang sudah diuji. Sebelum 2019, CentOS Linux adalah klon RHEL yang dibangun setelah rilis; model itu diganti karena kontribusi sulit dikirim balik ke hulu dan patch keamanan sering terlambat.
- RHEL adalah produk siap produksi dengan dukungan berlapis, sertifikasi perangkat keras dan perangkat lunak, serta jaminan pemeliharaan panjang.

Alur paket dari komunitas sampai ke produk terlihat lebih jelas sebagai diagram:

```mermaid
flowchart LR
  subgraph Komunitas
    EPEL["EPEL - paket tambahan SIG Fedora"]
    Fedora["Fedora - sumber inovasi hulu"]
  end
  subgraph Pengembangan
    CS["CentOS Stream - aliran pengembangan berkelanjutan"]
  end
  subgraph Perusahaan
    RHEL["RHEL - rilis siap produksi"]
  end
  subgraph Cloud
    UBI["UBI - image dasar container"]
  end
  subgraph OpenShift
    RHCOS["RHCOS - host container untuk OpenShift"]
  end
  EPEL -->|berkontribusi| Fedora
  Fedora -->|komponen inti| CS
  EPEL -->|paket kompatibel| RHEL
  CS -->|menjadi rilis| RHEL
  RHEL -->|komponen| UBI
  RHEL -->|komponen| RHCOS
```

Linimasa rilis menunjukkan jalur dari Fedora ke RHEL 9:

```mermaid
flowchart LR
  Rawhide["Fedora Rawhide - aliran pengembangan hulu"]
  F33["Fedora 33"]
  F34["Fedora 34"]
  F35["Fedora 35"]
  F36["Fedora 36"]
  CS9["CentOS Stream 9"]
  Beta["RHEL 9 Beta"]
  R90["RHEL 9.0"]
  R91["RHEL 9.1"]
  R92["RHEL 9.2"]
  Rawhide --> F33 --> F34 --> F35 --> F36
  F34 -.->|"menjadi hulu"| CS9
  CS9 --> Beta --> R90 --> R91 --> R92
```

Perbandingan singkatnya:

| Aspek | Fedora | CentOS Stream | RHEL |
| --- | --- | --- | --- |
| Umur dukungan | 12-18 bulan | 5 tahun | 10 tahun |
| Sertifikasi vendor | Tidak | Umumnya tidak | Ya |
| Dokumentasi | Komunitas | Komunitas | Red Hat |
| Dukungan ahli | Tidak | Tidak | Ya |
| Tim keamanan produk | Tidak | Tidak | Ya |
| Sertifikasi keamanan | Tidak | Tidak | Ya |
| Opsi tanpa biaya | Ya | Ya | Ya |
| Alat pengelolaan | Tidak | Tidak | Ya |

Alur pengembangannya berulang: Fedora Rawhide menyiapkan kernel dan aplikasi baru, rilis Fedora menjadi dasar CentOS Stream, lalu pembaruan dari Stream masuk ke RHEL minor yang sedang disiapkan. Red Hat melakukan pengujian perangkat keras, integrasi, dependensi, dan performa sebelum merilisnya.

## Varian RHEL

Tidak semua sistem perlu image instalasi tradisional.

- RHEL for Edge memakai Image Builder untuk membuat image sistem operasi yang dibangun khusus untuk perangkat tepi. Provisioning tanpa sentuhan dan pemantauan kesehatan menjadi bagian dari alur ini.
- RHCOS bukan sistem berdiri sendiri. Ia adalah host container berbasis RHEL yang dikelola bersama OpenShift dan memakai runtime CRI-O.
- UBI adalah turunan RHEL yang boleh dibagikan kembali, dipakai sebagai dasar image container. UBI menyediakan image dasar, image aplikasi seperti python atau nginx, dan repositori RPM untuk menambah dependensi.

Konten UBI boleh dipakai untuk pengembangan dan deployment tanpa langganan Red Hat. Agar mendapat dukungan operasional dan alat di luar kumpulan UBI, container berbasis UBI harus dijalankan di platform yang didukung Red Hat seperti OpenShift atau host RHEL. Konten non-UBI baru bisa diakses dengan langganan Red Hat.

## Memeriksa identitas sistem

Sebelum mengikuti saran dari internet, cek sistem yang sedang Anda pakai:

```bash
cat /etc/os-release
uname -r
rpm -E '%{rhel}'
hostnamectl status
```

Contoh keluaran (nilai dapat berbeda):

```text
NAME="Red Hat Enterprise Linux"
VERSION="9.5 (Plow)"
ID="rhel"
VERSION_ID="9.5"
5.14.0-503.el9.x86_64
9
Static hostname: servera.lab.example.com
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
Kernel: Linux 5.14.0-503.el9.x86_64
Architecture: x86-64
```

Pada Rocky Linux atau AlmaLinux 9, field `ID` dan `NAME` berubah, tetapi macro RPM tetap mengembalikan `9`. Perintah untuk RHEL 8 belum tentu cocok untuk RHEL 9, jadi samakan nomor mayor, minor, dan nama paket.

## Versi dan langganan

Nomor mayor menandakan keluarga sistem dan lamanya dukungan. Nomor minor, misalnya 9.5, adalah rilis kumulatif yang mengumpulkan patch keamanan, perbaikan, dan fitur yang sudah stabil. RHEL 9 dirilis 2022 dengan masa dukungan penuh sekitar lima tahun, dilanjutkan dukungan pemeliharaan.

RHEL tidak memungut biaya lisensi untuk perangkat lunak open source; yang dibayar pelanggan adalah akses ke repositori terpelihara, pembaruan, dan dukungan. Untuk belajar, langganan Developer gratis sudah cukup. Image evaluasi juga tersedia untuk jangka waktu terbatas. Penyedia cloud besar menyediakan image RHEL resmi dengan subscription management melalui Red Hat Cloud Access, sementara image UBI bisa dipakai untuk pengembangan tanpa langganan.

Image evaluasi RHEL diunduh dari Customer Portal dan mengharuskan akun Customer Portal gratis. Hak pembaruan serta dukungan hanya berlaku selama masa evaluasi; ketika masa itu berakhir dukungan berhenti, tetapi perangkat lunak yang sudah terpasang tetap berjalan.

Langganan Developer diambil lewat Red Hat Developer Program dengan akun personal di Customer Portal. Akun yang sudah terikat pada langganan dukungan suatu organisasi tidak boleh dipakai. Langganan ini bersifat mandiri (self-supported): tanpa dukungan teknis resmi, tetapi tetap memberi pembaruan produk berkelanjutan.

Penyedia cloud hyperscale seperti Amazon Web Services, Google Cloud Platform, dan Microsoft Azure menawarkan image RHEL resmi dengan subscription management melalui Red Hat Cloud Access. Langganan penuh untuk RHEL dan produk Red Hat bisa dibeli lewat penyedia cloud dan bersifat portabel di lingkungan hybrid maupun multicloud.

```bash
sudo subscription-manager status
sudo dnf repolist
```

Pada langganan dengan Simple Content Access, `Overall Status: Disabled` wajar selama sistem terdaftar dan repo dapat diakses. Di Rocky atau AlmaLinux, `subscription-manager` tidak ada dan `dnf repolist` langsung menampilkan repo aktif.

> [!TIP]
> Jalankan `cat /etc/os-release` dan `rpm -q <paket>` sebelum memakai tutorial dari internet. Versi yang berbeda sering memakai nama paket dan default yang berbeda pula.

## Checklist

- [ ] Anda dapat membedakan kernel, userspace, dan distribusi.
- [ ] Anda mengetahui komponen inti RHEL: kernel, systemd, RPM, DNF, SELinux.
- [ ] Anda dapat menjelaskan perbedaan lisensi copyleft dan permisif.
- [ ] Anda mengenal alur Fedora, CentOS Stream, dan RHEL.
- [ ] Anda dapat memeriksa versi dengan `os-release`, `uname -r`, dan macro RPM.
- [ ] Anda mengetahui perbedaan BaseOS dan AppStream serta arti langganan.

Pelajaran terkait: [Orientasi Lingkungan Kelas](/system-administration/001-orientasi-lingkungan-kelas), [Mengakses Command Line](/system-administration/006-mengakses-command-line), dan [Menjelaskan Konsep Hierarki Filesystem Linux](/system-administration/014-menjelaskan-konsep-hierarki-filesystem-linux).
