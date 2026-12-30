# Konfigurasi jaringan dan identitas sistem

Sistem LFS membutuhkan konfigurasi jaringan minimal agar bisa berkomunikasi setelah boot. Bab ini membahas file di `/etc/sysconfig`, `/etc/resolv.conf`, hostname, dan `/etc/hosts`.

## File konfigurasi antarmuka

Skrip jaringan LFS membaca file di `/etc/sysconfig/` dengan nama berawalan `ifconfig.`, misalnya `ifconfig.eth0`. Nama file harus cocok dengan nama antarmuka yang dipakai sistem. Jika udev memberi nama `enp5s0`, nama filenya menjadi `ifconfig.enp5s0`.

Contoh konfigurasi IP statis:

```ini
# /etc/sysconfig/ifconfig.eth0
ONBOOT=yes
IFACE=eth0
SERVICE=ipv4-static
IP=192.168.1.2
GATEWAY=192.168.1.1
PREFIX=24
BROADCAST=192.168.1.255
```

Arti variabel:

- `ONBOOT=yes` membuat antarmuka dinyalakan saat boot. Nilai selain `yes` membuatnya diabaikan sampai dimulai manual dengan `ifup`.
- `IFACE` adalah nama antarmuka; harus sama dengan ekstensi nama file.
- `SERVICE=ipv4-static` memakai modul `/lib/services/ipv4-static` untuk alamat statis. Metode lain seperti DHCP tersedia lewat BLFS.
- `IP` alamat IPv4, `GATEWAY` gateway default, dan `PREFIX` panjang subnet.
- `BROADCAST` alamat broadcast subnet.

Jika tidak ada gateway, komentari atau hapus baris `GATEWAY`. Contoh nilai `PREFIX=24` berarti netmask `255.255.255.0`.

Setelah sistem boot, antarmuka dapat diatur manual:

```bash
ifup eth0
ifdown eth0
```

## DNS dengan `/etc/resolv.conf`

DNS menerjemahkan nama domain ke alamat IP. File `/etc/resolv.conf` berisi server DNS yang dipakai sistem.

```ini
# Begin /etc/resolv.conf
domain <domain-anda>
nameserver <IP-nameserver-utama>
nameserver <IP-nameserver-sekunder>
# End /etc/resolv.conf
```

- `domain` bisa diganti `search`.
- Jika hanya punya satu DNS, hapus baris nameserver kedua.
- Nameserver bisa berupa router lokal atau DNS publik seperti `8.8.8.8` dan `8.8.4.4`.
- Tanpa nama domain yang terdaftar, gunakan domain lokal atau `localdomain`.

## Hostname

Hostname disimpan di `/etc/hostname`:

```bash
echo "<nama-host>" > /etc/hostname
```

Isi nama host pendek saja, bukan FQDN. Informasi domain lengkap diletakkan di `/etc/hosts`.

## `/etc/hosts`

File hosts memetakan nama ke alamat IP sebelum DNS dipakai. Beberapa program, terutama mail transfer agent, membutuhkan FQDN yang valid meski sistem tidak terhubung internet.

Format:

```text
IP_address myhost.example.org aliases
```

Jika sistem hanya di jaringan lokal, gunakan alamat IP privat seperti `192.168.1.2`. Contoh:

```ini
# Begin /etc/hosts
127.0.0.1  localhost
127.0.1.1  <hostname>.localdomain <hostname>
::1        localhost ip6-localhost ip6-loopback
# End /etc/hosts
```

Sesuaikan dengan konfigurasi jaringan dan nama host yang dipilih. Jika sistem terhubung internet dengan IP publik dan domain terdaftar, gunakan FQDN yang sesuai. Jika tidak, `localhost.localdomain` boleh dipakai untuk kebutuhan internal.

## Menguji konfigurasi

Setelah boot, periksa antarmuka dan routing:

```bash
ip addr show
ip route show
cat /etc/resolv.conf
getent hosts <nama-host>
```

Untuk menguji DNS:

```bash
getent hosts example.com
```

Jika perintah `ping` tersedia, uji konektivitas lokal dan gateway. Jangan langsung menyalahkan DNS bila alamat IP gateway belum bisa di-ping; periksa `ip route` dan status `ONBOOT` terlebih dahulu.

## Ringkasan

Konfigurasi jaringan LFS basic terdiri dari file `ifconfig.*`, `/etc/resolv.conf`, `/etc/hostname`, dan `/etc/hosts`. Nama antarmuka harus cocok dengan nama yang diberikan udev. Isi alamat IP dan DNS sesuai jaringan Anda, lalu uji dengan `ip` dan `getent` setelah boot.

Daftar periksa singkat:

- [ ] File `/etc/sysconfig/ifconfig.<antarmuka>` sudah dibuat dengan nama antarmuka yang benar.
- [ ] `ONBOOT=yes`, `IP`, `PREFIX`, dan `GATEWAY` sudah sesuai.
- [ ] `/etc/resolv.conf` berisi nameserver yang bisa dijangkau.
- [ ] `/etc/hostname` berisi hostname pendek.
- [ ] `/etc/hosts` memetakan localhost, hostname, dan IPv6 loopback.
