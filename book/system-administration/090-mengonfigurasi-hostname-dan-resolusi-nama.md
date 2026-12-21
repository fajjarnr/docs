# Mengonfigurasi Hostname dan Resolusi Nama

Hostname adalah identitas mesin di jaringan, sedangkan resolusi nama menghubungkan nama dengan alamat IP. RHEL 9 menyediakan `hostnamectl` untuk hostname, `/etc/hosts` untuk pemetaan lokal, dan NetworkManager untuk server DNS pada profil koneksi. Pelajaran ini membahas ketiganya beserta cara memverifikasinya.

## Hostname statis, transient, dan pretty

`hostnamectl` mengelola tiga jenis hostname. Hostname statis disimpan di `/etc/hostname` dan dipakai saat boot. Hostname transient berasal dari kernel atau DHCP dan dapat berubah saat runtime. Hostname pretty adalah nama bebas untuk tampilan. Untuk server, gunakan Fully Qualified Domain Name (FQDN) sebagai hostname statis.

```bash
hostnamectl status
sudo hostnamectl set-hostname servera.lab.example.com
hostnamectl --static
cat /etc/hostname
```

Contoh output (nilai dapat berbeda):

```text
$ hostnamectl --static
servera.lab.example.com
$ hostnamectl status
 Static hostname: servera.lab.example.com
       Icon name: computer-vm
         Chassis: vm
      Machine ID: 8b1f3c2d4e5f6a7b8c9d0e1f2a3b4c5d
         Boot ID: 2c4d6e8f0a1b2c3d4e5f6a7b8c9d0e1f
  Virtualization: kvm
```

Setelah hostname diubah, buka sesi baru atau logout agar prompt shell menampilkan nama baru. Pastikan nama host dapat di-resolve, minimal lewat `/etc/hosts` atau DNS, agar layanan yang memanggil nama diri sendiri tidak gagal saat start.

## File /etc/hosts dan urutan NSS

`/etc/hosts` memetakan alamat IP ke nama dan alias. Formatnya adalah alamat, nama host utama, lalu alias. File ini dibaca sebelum DNS bila `/etc/nsswitch.conf` berisi `hosts: files dns`.

```bash
cat /etc/hosts
getent hosts servera.lab.example.com
```

Contoh isi `/etc/hosts`:

```text
127.0.0.1   localhost localhost.localdomain localhost4 localhost4.localdomain4
::1         localhost localhost.localdomain localhost6 localhost6.localdomain6
192.0.2.10  servera.lab.example.com servera
```

Gunakan `sudo tee -a /etc/hosts` untuk menambah entri, bukan redirect `sudo ... >`. Jangan menaruh pemetaan sementara di `/etc/hosts` tanpa mencatatnya; entri itu akan menimpa DNS dan membingungkan diagnosis.

## Server DNS pada profil NetworkManager

Pada RHEL 9, NetworkManager menulis daftar server DNS dari profil aktif ke `/etc/resolv.conf`. Hindari menyunting file itu langsung karena perubahan dapat ditimpa saat koneksi diaktifkan ulang. Atur DNS lewat profil:

```bash
sudo nmcli connection modify ens192-static ipv4.dns "192.0.2.1 1.1.1.1"
sudo nmcli connection modify ens192-static ipv4.dns-search "lab.example.com"
sudo nmcli connection modify ens192-static ipv4.ignore-auto-dns yes
sudo nmcli connection up ens192-static
cat /etc/resolv.conf
```

`ipv4.ignore-auto-dns yes` diperlukan bila Anda ingin mengabaikan DNS dari DHCP. Untuk IPv6, gunakan `ipv6.dns` dan `ipv6.ignore-auto-dns`. Perubahan baru berlaku setelah profil diaktifkan ulang, yang dapat memutus sesi SSH.

## Pengujian resolusi nama

`getent hosts` mengikuti urutan NSS termasuk `/etc/hosts`, sedangkan `dig` bertanya langsung ke server DNS. Gunakan keduanya untuk membedakan sumber jawaban.

```bash
getent hosts servera.lab.example.com
dig +short servera.lab.example.com
dig +short servera.lab.example.com @192.0.2.1
```

> [!TIP]
> Jika `getent` berhasil tetapi `dig` gagal, jawaban kemungkinan berasal dari `/etc/hosts`. Jika `dig` ke server tertentu berhasil tetapi permintaan biasa gagal, periksa nilai `nameserver` di `/etc/resolv.conf` dan DNS di profil aktif.

> [!WARNING]
> Mengubah hostname atau DNS pada server produksi dapat memengaruhi layanan yang bergantung pada nama host dan autentikasi. Catat nilai lama sebelum mengubah dan uji layanan utama setelahnya.

## Checklist

- [ ] Hostname statis diatur dengan `hostnamectl set-hostname` dan berisi FQDN.
- [ ] Nama host dapat di-resolve lewat `/etc/hosts` atau DNS.
- [ ] Server DNS diatur lewat profil NetworkManager, bukan dengan menyunting `/etc/resolv.conf`.
- [ ] `ipv4.ignore-auto-dns` dipertimbangkan saat memakai DHCP.
- [ ] Resolusi diuji dengan `getent hosts` dan `dig`.

Pelajaran terkait: [Guided Exercise: Hostname dan DNS](/system-administration/091-guided-exercise-hostname-dan-dns), [Memvalidasi Konfigurasi Jaringan](/system-administration/084-memvalidasi-konfigurasi-jaringan), dan [Menjelaskan Konsep Jaringan](/system-administration/082-menjelaskan-konsep-jaringan).
