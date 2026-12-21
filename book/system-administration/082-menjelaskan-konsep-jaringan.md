# Menjelaskan Konsep Jaringan

Sebelum menyentuh `nmcli`, ada baiknya memahami apa yang sebenarnya dikonfigurasi. Model TCP/IP merangkai komunikasi menjadi empat lapis: data dipecah menjadi paket, diberi alamat, dikirim, dirutekan, lalu diterima di tujuan. Rincian model ini dirumuskan dalam RFC 1122. Setiap perintah yang Anda jalankan di pelajaran berikutnya berbicara di salah satu lapis tersebut, jadi mengenal peta keseluruhannya membuat perintah itu masuk akal, bukan sekadar hafalan.

## Empat lapis TCP/IP

- **Application.** Tiap aplikasi punya aturan komunikasi sendiri agar klien dan server bisa saling mengerti lintas platform. Contoh umum: SSH, HTTPS untuk web aman, FTP untuk berbagi berkas, dan SMTP untuk pengiriman surat elektronik.
- **Transport.** TCP dan UDP adalah protokol lapis ini. TCP membangun koneksi dan mengirim secara andal; UDP mengirim datagram tanpa koneksi. Protokol aplikasi boleh memakai port TCP maupun UDP, dan daftar port yang dikenal serta terdaftar ada di `/etc/services`. Gabungan port layanan dan alamat IP membentuk socket. Tiap paket membawa socket sumber dan socket tujuan, informasi yang dipakai saat memantau maupun menyaring trafik.
- **Internet.** Lapis ini membawa data dari host sumber ke host tujuan. IPv4 dan IPv6 adalah protokol di lapis ini. Tiap host memiliki alamat IP dan prefix untuk menentukan alamat jaringan, sementara router menghubungkan jaringan yang berbeda.
- **Link.** Lapis ini menyediakan sambungan ke media fisik. Ethernet kabel memakai standar 802.3 dan Wi-Fi memakai 802.11. Tiap perangkat fisik memiliki alamat MAC (Media Access Control), juga disebut alamat hardware, yang dipakai untuk menuju perangkat dalam segmen jaringan lokal.

Padanan antara empat lapis TCP/IP dan tujuh lapis OSI:

```mermaid
flowchart LR
  subgraph TCPIP["Model TCP/IP"]
    A1["Application - SSH HTTP FTP SMTP"] --> T1["Transport - TCP UDP"] --> I1["Internet - IPv4 IPv6 ICMP"] --> L1["Link - MAC Ethernet Wi-Fi"]
  end
  subgraph OSI["Model OSI"]
    O7["Application"] --> O6["Presentation"] --> O5["Session"] --> O4["Transport"] --> O3["Network"] --> O2["Data link"] --> O1["Physical"]
  end
  A1 -.-> O7
  A1 -.-> O6
  A1 -.-> O5
  T1 -.-> O4
  I1 -.-> O3
  L1 -.-> O2
  L1 -.-> O1
```

## Nama antarmuka jaringan

Tiap port jaringan punya nama yang dipakai untuk mengidentifikasi dan mengonfigurasinya. RHEL versi lama memakai `eth0`, `eth1`, `eth2` berdasarkan urutan deteksi. Cara ini rapuh: penambahan atau pencabutan perangkat bisa menggeser nama, dan standar PCIe tidak menjamin urutan deteksi saat boot, sehingga nama bisa berubah tanpa sengaja.

Mulai RHEL 7, penamaan dihasilkan dari informasi firmware, topologi bus PCI, dan jenis perangkat, bukan urutan deteksi, sehingga konsisten antar reboot. Awalan nama menunjukkan jenisnya: `en` untuk Ethernet, `wl` untuk WLAN, dan `ww` untuk WWAN. Sisanya diambil dari letak perangkat:

- `oN` berarti perangkat on-board dengan indeks unik N dari firmware. Nama `eno1` adalah perangkat Ethernet on-board pertama.
- `sN` berarti perangkat pada slot hotplug PCI ke-N, misalnya `ens3` untuk kartu Ethernet di slot 3.
- `pMsN` berarti perangkat PCI pada bus M slot N. Antarmuka `wlp4s0` adalah kartu WLAN di bus PCI 4 slot 0.

Bila kartu bersifat multifungsi, misalnya kartu Ethernet dengan beberapa port atau perangkat yang menggabungkan Ethernet dan fungsi lain, muncul `fN` di nama. `enp0s1f0` adalah fungsi 0 dari kartu Ethernet di bus 0 slot 1, sedangkan port keduanya bernama `enp0s1f1`. Penamaan persisten berarti nama tidak berubah walaupun perangkat ditambah atau dicabut; sistem dengan satu antarmuka pun memakai skema informasi hardware, bukan skema kernel `eth0`.

## Alamat dan subnet IPv4

IPv4 masih paling umum di jaringan enterprise, meski pemakaiannya di jaringan seluler sudah kalah dari IPv6. Alamat IPv4 adalah bilangan 32 bit yang ditulis sebagai empat oktet desimal 0 sampai 255 yang dipisahkan titik. Alamat terbagi atas prefix jaringan yang menandai subnet unik dan nomor host yang menandai perangkat tertentu. Semua host dalam subnet yang sama punya prefix sama dan bisa berbicara langsung tanpa router. Router biasanya berperang sebagai gateway yang menghubungkan jaringan berbeda.

Istilah segmen dan subnet sering tertukar. Segmen lebih mengarah ke tautan fisik atau virtual di lapis link, sedangkan subnet mengarah ke pengalamatan logis di lapis jaringan. Memecah alamat jaringan besar menjadi beberapa subnet disebut subnetting.

Dulu prefix unicast hanya boleh 8, 16, atau 24 bit, dikenal sebagai kelas A, B, dan C. Kini panjang prefix bersifat variabel sesuai CIDR (Classless Inter-Domain Routing), meskipun orang masih menyebut jaringan /8, /16, dan /24 dengan sebutan kelas lama. Netmask adalah masker biner yang menentukan berapa bit menjadi prefix. Masker lebih panjang menyisakan lebih sedikit bit untuk host, sehingga jumlah host lebih sedikit. Netmask ditulis dua cara: notasi CIDR berupa garis miring dan angka sampai 32, misalnya `/24`, atau empat oktet desimal, misalnya `255.255.255.0`.

Dalam subnet ada tiga alamat yang perlu dikenal. Alamat jaringan adalah alamat terendah dengan semua bit host bernilai nol. Alamat broadcast adalah alamat tertinggi dengan semua bit host bernilai satu, dipakai untuk mengirim ke seluruh host di subnet. Alamat gateway boleh memakai nomor host mana pun yang unik, tetapi lazimnya memakai host pertama, yaitu semua bit nol kecuali bit terakhir bernilai satu; konvensi ini tidak wajib, dan subnet yang tidak butuh komunikasi keluar tidak perlu gateway. Untuk menghitung bagian jaringan, lakukan operasi AND biner antara alamat dan netmask; untuk bagian host, operasi OR pada bit-bit yang tersisa.

Prefix `/24` menyisakan 8 bit, sehingga ada 255 kemungkinan alamat dan 254 alamat host yang bisa dipakai. Prefix `/16` menyisakan 16 bit atau 65.536 alamat. Tiga contoh perhitungannya:

Pemisahan bit jaringan dan host untuk dua prefix:

```mermaid
flowchart LR
  A24["192.168.5.3/24"] -->|"255.255.255.0"| N24["Jaringan 192.168.5.0 - 24 bit"]
  A24 -->|"8 bit host"| H24["Host 3"]
  A16["172.17.5.3/16"] -->|"255.255.0.0"| N16["Jaringan 172.17.0.0 - 16 bit"]
  A16 -->|"16 bit host"| H16["Host 5.3"]
```

**Alamat `192.168.1.107/24`**

| Field | Nilai desimal | Biner |
| --- | --- | --- |
| Prefix jaringan | /24 atau 255.255.255.0 | `11111111.11111111.11111111.00000000` |
| Alamat host | 192.168.1.107 | `11000000.10101000.00000001.01101011` |
| Alamat jaringan | 192.168.1.0 | `11000000.10101000.00000001.00000000` |
| Rentang host | 192.168.1.1 sampai 192.168.1.254 | `...00000001` sampai `...11111110` |
| Broadcast | 192.168.1.255 | `11000000.10101000.00000001.11111111` |

**Alamat `172.16.181.23/19`**

Prefix `/19` memakai hanya sebagian oktet, jadi panjang masker tidak harus kelipatan 8. Sisa 13 bit memberi 8.190 alamat host.

| Field | Nilai desimal | Biner |
| --- | --- | --- |
| Prefix jaringan | /19 atau 255.255.224.0 | `11111111.11111111.11100000.00000000` |
| Alamat host | 172.16.181.23 | `10101100.00010000.10110101.00010111` |
| Alamat jaringan | 172.16.160.0 | `10101100.00010000.10100000.00000000` |
| Rentang host | 172.16.160.1 sampai 172.16.191.254 | `...00000001` sampai `...11111110` |
| Broadcast | 172.16.191.255 | `10101100.00010000.10111111.11111111` |

**Alamat `10.1.1.18/8`**

Prefix `/8` menandakan jaringan besar; hanya oktet pertama yang menjadi prefix, sehingga `10.0.0.0` adalah jaringannya dan sisa 24 bit memberi 16.777.214 alamat host. Broadcast-nya `10.255.255.255`.

| Field | Nilai desimal | Biner |
| --- | --- | --- |
| Prefix jaringan | /8 atau 255.0.0.0 | `11111111.00000000.00000000.00000000` |
| Alamat host | 10.1.1.18 | `00001010.00000001.00000001.00010010` |
| Alamat jaringan | 10.0.0.0 | `00001010.00000000.00000000.00000000` |
| Rentang host | 10.0.0.1 sampai 10.255.255.254 | `...00000001` sampai `...11111110` |
| Broadcast | 10.255.255.255 | `00001010.11111111.11111111.11111111` |

## Rute IPv4

Paket bergerak antarhost dalam satu subnet dan antarjaringan lewat router. Tiap host menyimpan tabel rute yang memuat jaringan tujuan, antarmuka yang dipakai, dan alamat router bila paket harus diteruskan. Aturan pencocokan prefix terpanjang berlaku: bila beberapa entri cocok, entri dengan prefix paling panjang yang menang. Bila tidak ada entri yang lebih spesifik, paket memakai rute default `0.0.0.0/0` yang menunjuk ke router gateway di subnet lokal. Router yang menerima paket bukan untuk dirinya meneruskan lagi sesuai tabelnya, sampai paket tiba di jaringan dan host tujuan.

Contoh tabel rute pada mesin `hostb`:

| Tujuan | Antarmuka | Router bila perlu |
| --- | --- | --- |
| 192.168.5.0/24 | `enp0s1f0` | |
| 192.168.6.0/24 | `enp0s2f0` | |
| 172.17.0.0/16 | `enp0s1f0` | 192.168.5.1 |
| 0.0.0.0/0 (default) | `enp0s1f0` | 192.168.5.1 |

Trafik ke host di `192.168.6.0/24` dikirim langsung lewat `enp0s2f0` karena `hostb` memiliki antarmuka yang terpasang di jaringan itu, yaitu pencocokan terdekat. Trafik ke `172.17.50.120` cocok dengan entri ketiga, tetapi `hostb` tidak punya antarmuka di jaringan tersebut, sehingga paket dikirim ke hop berikutnya `192.168.5.1` lewat `enp0s1f0` lalu diteruskan. Entri itu tidak muncul dengan sendirinya; seseorang yang memahami topologi harus menambahkannya ke tabel rute. Trafik yang tidak cocok entri mana pun, termasuk koneksi ke internet, mengikuti rute default lewat `192.168.5.1`.

Topologi jaringan yang dipakai contoh rute tersebut:

```mermaid
flowchart LR
  HA["hosta - 192.168.5.3"] --> N5["Jaringan 192.168.5.0/24"]
  HB["hostb - enp0s1f0 192.168.5.4"] --> N5
  HB -->|"enp0s2f0"| N6["Jaringan 192.168.6.0/24"]
  N5 -->|"gateway 192.168.5.1"| R["Router"]
  N6 --> R
  R --> N17["Jaringan 172.17.0.0/16"]
  N17 --> DNS["Server DNS"]
  N17 --> INET["Internet"]
```

## DHCP atau konfigurasi statis

Server bisa memperoleh pengaturan IPv4 otomatis dari DHCP. Klien DHCP di host bertanya pada subnet memakai protokol lapis link untuk menemukan server atau proxy DHCP, lalu menyetujui alamat unik beserta pengaturan lain untuk jangka sewa tertentu. Sewa harus diminta perpanjangan secara berkala agar alamat tetap dipakai. Alternatifnya, konfigurasi statis dibaca dari berkas konfigurasi lokal. Nilainya harus sesuai subnet, dan koordinasi dengan administrator jaringan diperlukan agar tidak bertabrakan dengan server lain.

## Alamat dan subnet IPv6

IPv6 dirancang untuk memperluas jumlah alamat secara besar-besaran. Protokol ini dipakai baik di jaringan enterprise maupun komunikasi seluler, dan hampir semua penyedia layanan internet menggunakannya secara luas untuk peralatan internal maupun pemberian alamat dinamis ke perangkat pelanggan. IPv6 juga bisa jalan berdampingan dengan IPv4 dalam mode dual-stack; RHEL beroperasi dalam mode ini secara default, sehingga satu antarmuka boleh memiliki kedua jenis alamat.

Alamat IPv6 adalah bilangan 128 bit yang biasanya ditulis sebagai delapan kelompok empat karakter heksadesimal. Tiap karakter disebut nibble, setengah byte atau 4 bit, sehingga satu kelompok mewakili 16 bit. Penulisan lengkapnya terlihat seperti `2001:0db8:0000:0010:0000:0000:0000:0001`. Nol di depan dalam kelompok boleh dihilangkan, menjadi `2001:db8:0:10:0:0:0:1`, dan deretan kelompok nol berurutan boleh diringkas dengan tepat satu pasangan titik dua, menjadi `2001:db8:0:10::1`. Penulisan `2001:db8::0010:0:0:0:1` memang sah tetapi lebih membingungkan. Kebiasaan yang baik: hilangkan nol depan, pakai `::` sepanjang mungkin, bila ada dua deretan nol yang sama panjang ringkas yang kiri dengan `::` dan yang kanan dengan `:0:`, jangan pakai `::` untuk satu kelompok nol saja, dan gunakan huruf kecil untuk a sampai f. Saat port TCP atau UDP mengikuti alamat IPv6, alamatnya harus dibungkus tanda kurung siku agar port tidak dianggap bagian dari alamat, misalnya `[2001:db8:0:10::1]:80`.

Alamat unicast IPv6 terdiri dari prefix jaringan dan interface ID. Beda dengan IPv4, IPv6 punya masker subnet baku `/64` untuk hampir semua alamat normal: setengah dari 128 bit menjadi prefix dan setengahnya lagi interface ID, sehingga satu subnet secara teoretis menampung 2^64 host. Penyedia biasanya mengalokasikan prefix lebih pendek, misalnya `/48`, kepada organisasi. Dari alokasi `/48` tersedia 16 bit untuk membuat hingga 65.536 subnet `/64`. Beberapa alamat dan jaringan yang sering muncul:

| Alamat atau jaringan | Fungsi | Keterangan |
| --- | --- | --- |
| `::1/128` | localhost | Setara `127.0.0.1/8`, dipasang pada antarmuka loopback. |
| `::` | Alamat tak tersebut | Setara `0.0.0.0`; pada layanan bisa berarti mendengar di semua alamat yang dikonfigurasi. |
| `::/0` | Rute default | Setara `0.0.0.0/0`; semua trafik tanpa rute lebih baik dikirim ke router entri ini. |
| `2000::/3` | Unicast global | IANA mengalokasikan alamat normal dari ruang ini, mencakup `2000::/16` sampai `3fff::/16`. |
| `fd00::/8` | Alamat lokal unik (RFC 4193) | Mirip ruang privat RFC 1918, bisa dipakai sendiri di dalam organisasi tetapi tidak di internet global. Situs memilih satu `/48` secara acak lalu memecahnya menjadi `/64`. |
| `fe80::/10` | Link-local | Tiap antarmuka IPv6 otomatis memakai alamat ini, bekerja hanya di tautan lokal pada jaringan `fe80::/64`. |
| `ff00::/8` | Multicast | Setara `224.0.0.0/4`; mengirim ke banyak host sekaligus dan penting karena IPv6 tidak punya broadcast. |

Tabel di atas adalah alokasi yang dicadangkan untuk tujuan tertentu, bukan satu jaringan tunggal. Jaringan IPv6 dialokasikan dari ruang unicast global dan link-local dengan masker baku `/64`.

Alamat link-local tidak bisa dirutekan dan hanya dipakai untuk berbicara dengan sistem dalam satu tautan yang sama. Awalnya interface ID-nya dibentuk dari alamat MAC, tetapi itu memungkinkan perangkat dilacak dan menimbulkan masalah privasi. Secara default RHEL 9 membangkitkan interface ID acak namun stabil menurut algoritma RFC 7217, diatur oleh pengaturan koneksi `ipv6.addr-gen-mode` yang bernilai `stable-privacy`. IPv6 Privacy Extensions (RFC 4941) adalah solusi lain untuk masalah yang sama, diatur terpisah dan tidak aktif secara default.

```console
[user@host ~]$ ip addr show dev eth0
3: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 52:54:00:01:fa:0a brd ff:ff:ff:ff:ff:ff
    inet 10.42.0.1/16 brd 10.42.255.255 scope global noprefixroute eth0
       valid_lft forever preferred_lft forever
    inet6 fe80::7418:cf98:c742:3681/64 scope link noprefixroute
       valid_lft forever preferred_lft forever
```

```console
[user@host ~]$ ip -br addr show dev eth0
eth0          UP          10.42.0.1/16 fe80::7418:cf98:c742:3681/64
```

Antarmuka selalu menyimpan alamat link-local, baik ketika alamat IPv6 yang bisa dirutekan ditetapkan manual maupun otomatis. Multicast mengirim ke alamat khusus yang diterima banyak sistem. Beda dengan broadcast yang tidak bisa dirutekan dan hanya mencapai host di subnet lokal, paket multicast bisa diteruskan ke host tertentu yang meminta paket tersebut, melewati router bila semua router perantara mendukungnya. Karena IPv6 tidak punya broadcast, multicast memegang peran lebih besar. Alamat `ff02::1` adalah alamat `all-nodes` link-local yang bersikap seperti broadcast; ping ke alamat ini menjangkau semua node di tautan, dan alamat multicast scope-link seperti `ff02::/8` harus disertai pengenal scope:

```console
[user@host ~]$ ping6 ff02::1%ens3
PING ff02::1%ens3(ff02::1) 56 data bytes
64 bytes from fe80::211:22ff:feaa:bbcc: icmp_seq=1 ttl=64 time=0.072 ms
64 bytes from fe80::200:aaff:fe33:2211: icmp_seq=1 ttl=64 time=102 ms (DUP!)
64 bytes from fe80::bcd:efff:fea1:b2c3: icmp_seq=1 ttl=64 time=103 ms (DUP!)
64 bytes from fe80::211:22ff:feaa:bbcc: icmp_seq=2 ttl=64 time=0.079 ms
...output omitted...
```

## Cara mendapatkan alamat IPv6

Selain penetapan manual, IPv6 punya dua metode dinamis, salah satunya DHCPv6. Beberapa interface ID tidak boleh dipakai sebagai alamat host normal: identifier semua nol (`0000:0000:0000:0000`, subnet router anycast, misalnya `2001:db8::` pada jaringan `2001:db8::/64`) dan rentang `fdff:ffff:ffff:ff80` sampai `fdff:ffff:ffff:ffff`.

DHCPv6 bekerja berbeda dari DHCP IPv4 karena tidak ada broadcast. Host mengirim permintaan dari alamat link-local ke port 547/UDP pada grup multicast `ff02::1:2` (`all-dhcp-servers`). Server yang mendengarkan menjawab ke port 546/UDP pada alamat link-local klien. Paket `dhcp` di RHEL 9 menyediakan dukungan server DHCPv6.

Metode dinamis kedua adalah SLAAC (Stateless Address Autoconfiguration). Host menetapkan alamat link-local `fe80::/64` lalu mengirim router solicitation ke grup `ff02::2` (`all-routers`). Router IPv6 di tautan menjawab dengan prefix subnet yang sudah disiapkan beserta informasi lain, dan host menggabungkan prefix itu dengan interface ID yang dibentuk seperti alamat link-local. Router secara berkala mengirim router advertisement untuk menegaskan atau memperbarui informasi tersebut. Paket `radvd` di RHEL 9 memungkinkan router berbasis RHEL menyediakan SLAAC lewat router advertisement.

Sistem RHEL 9 yang memakai DHCP untuk IPv4 biasanya juga memakai SLAAC untuk IPv6, sehingga host bisa mendapat alamat IPv6 tambahan secara tak terduga saat router IPv6 baru muncul di jaringan. Beberapa jaringan menggabungkan keduanya: SLAAC memberi informasi alamat jaringan, DHCPv6 memberi opsi tambahan seperti server DNS dan domain pencarian.

## Hostname dan alamat IP

Alamat IP tidak ramah dibaca manusia, sehingga orang lebih suka memakai hostname. Ada dua mekanisme pemetaan hostname ke alamat. Cara pertama memasang entri statis untuk tiap hostname di berkas `/etc/hosts` pada setiap sistem, yang berarti berkas itu harus diperbarui manual di semua server. Cara kedua memakai DNS, jaringan server terdistribusi yang menyediakan layanan resolusi nama. Agar resolusi bekerja, host harus tahu nameserver yang ditanya. Nameserver tidak harus berada di subnet yang sama, tetapi harus bisa dijangkau. Alamatnya biasanya diperoleh lewat DHCP atau ditulis statis di `/etc/resolv.conf`.

## Membaca konfigurasi dari command line

```bash
ip -br addr
ip route
cat /etc/resolv.conf
getent hosts servera.lab.example.com
sudo ss -tulpn
```

Contoh keluaran (nilai dapat berbeda):

```text
lo               UNKNOWN        127.0.0.1/8 ::1/128
ens192           UP             192.0.2.10/24 fe80::5054:ff:fe12:3456/64
default via 192.0.2.1 dev ens192 proto static metric 100
192.0.2.0/24 dev ens192 proto kernel scope link src 192.0.2.10 metric 100
```

> [!TIP]
> Perintah `ip` mengubah keadaan kernel secara langsung dan bersifat sementara. Perubahan permanen dilakukan lewat profil NetworkManager, bukan dengan `ip addr add`, agar tetap ada setelah reboot atau reset koneksi.

## Referensi

Manual `services` (5), `ping` (8), `biosdevname` (1), dan `udev` (7), serta panduan *Configuring and Managing Networking* untuk RHEL 9 di `https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/configuring_and_managing_networking/index/`. RFC yang relevan antara lain RFC 2460, 4291, 5952, 4862, 3315, 3736, 4193, 7217, dan 8415.

## Checklist

- [ ] Anda dapat menjelaskan empat lapis TCP/IP, socket, dan isi `/etc/services`.
- [ ] Anda dapat membaca nama antarmuka persisten seperti `eno1`, `ens3`, dan `wlp4s0`.
- [ ] Anda dapat menghitung alamat jaringan, rentang host, dan broadcast dari prefix `/24`, `/19`, serta `/8`.
- [ ] Anda dapat menjelaskan pencocokan prefix terpanjang dan rute default `0.0.0.0/0`.
- [ ] Anda dapat membedakan DHCP, konfigurasi statis, DHCPv6, dan SLAAC.
- [ ] Anda dapat membaca alamat link-local, multicast `ff02::1`, dan alasan IPv6 tidak dimatikan.
- [ ] Anda dapat membedakan resolusi lewat `/etc/hosts` dan DNS.

Pelajaran terkait: [Kuis: Konsep Jaringan](/system-administration/083-kuis-konsep-jaringan), [Memvalidasi Konfigurasi Jaringan](/system-administration/084-memvalidasi-konfigurasi-jaringan), dan [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line).
