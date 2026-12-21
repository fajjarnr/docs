# Lab: Mengelola Jaringan

Lab ini menyatukan seluruh keterampilan jaringan bab ini: membuat profil statis, memberikan dua alamat IPv4 padanya, mengatur agar profil itu dipakai saat boot, menambah alias di `/etc/hosts`, lalu memverifikasi hasil setelah reboot. Mengaktifkan profil baru di antarmuka yang sama dapat memutus SSH, jadi kerjakan dari konsol hypervisor atau siapkan snapshot dan akses konsol.

## Tujuan

- Membaca perangkat, profil aktif, dan konfigurasi awal.
- Membuat profil Ethernet statis dengan alamat pertama, gateway, dan DNS.
- Menambah alamat IPv4 kedua dengan `+ipv4.addresses` dan menautkannya ke nama di `/etc/hosts`.
- Mengatur autoconnect sehingga profil baru dipakai setelah reboot.
- Memverifikasi alamat, rute, resolusi, dan konektivitas, lalu mengembalikan sistem ke profil semula.

## Persiapan

- VM RHEL 9 dengan NetworkManager aktif.
- Akses `sudo` dan akses konsol hypervisor yang sudah diuji.
- Snapshot bernama `sebelum-lab-12` sebelum mulai.
- Pilihan alamat statis yang tidak bentrok dengan VM lain. Contoh memakai `192.0.2.50/24` dan alamat kedua `10.0.1.1/24`; sesuaikan dengan subnet lab Anda. Gateway dan DNS harus nilai nyata di lab.

Nama antarmuka dan nama koneksi bisa berbeda antar platform. Petakan antarmuka dari alamat MAC, lalu catat keadaan awal yang akan dipulihkan:

```bash
ip link
nmcli device status
nmcli connection show --active
nmcli device show ens192
ip -br addr
ip route
cat /etc/resolv.conf
hostnamectl --static
```

## Langkah 1: Buat profil statis tanpa aktivasi

Ganti `ens192` dan `ens192-auto` dengan perangkat serta profil aktif di lab Anda. Jangan memakai nama yang sama dengan profil aktif.

```bash
sudo nmcli connection add type ethernet con-name lab-static ifname ens192 \
  ipv4.method manual ipv4.addresses 192.0.2.50/24 \
  ipv4.gateway 192.0.2.1 ipv4.dns "192.0.2.1 1.1.1.1" \
  ipv4.routes "198.51.100.0/24 192.0.2.1" \
  connection.autoconnect no
nmcli -f ipv4.method,ipv4.addresses,ipv4.gateway,ipv4.dns,ipv4.routes,connection.autoconnect connection show lab-static
```

Contoh output (nilai dapat berbeda):

```text
ipv4.method:                            manual
ipv4.addresses:                         192.0.2.50/24
ipv4.gateway:                           192.0.2.1
ipv4.dns:                               192.0.2.1,1.1.1.1
ipv4.routes:                            { ip = 198.51.100.0/24, nh = 192.0.2.1 }
connection.autoconnect:                 no
```

> [!CAUTION]
> Jangan menghapus profil aktif atau profil asli dengan `nmcli connection delete`. Hapus hanya `lab-static` setelah profil asli kembali aktif dan terverifikasi.

## Langkah 2: Tambah alamat kedua dan alias

Tanda `+` menambah nilai ke daftar yang sudah ada, sehingga alamat pertama tidak hilang:

```bash
sudo nmcli connection modify lab-static +ipv4.addresses 10.0.1.1/24
sudo nmcli connection reload
printf '%s\n' '10.0.1.1 private' | sudo tee -a /etc/hosts
```

`nmcli connection reload` memberi tahu NetworkManager bahwa berkas profil berubah. Nama `private` kini bisa dipakai sebagai pengganti alamat `10.0.1.1`, dan `getent hosts private` harus menunjukkan alamat itu.

## Langkah 3: Aktifkan dan verifikasi

Dari konsol atau sesi yang siap terputus:

```bash
sudo nmcli connection up lab-static
ip -br addr
ip route
ip route get 198.51.100.1
cat /etc/resolv.conf
nmcli device status
ping -c 3 192.0.2.1
ping -c 3 private
```

Kedua alamat harus muncul pada antarmuka, rute default dan rute `198.51.100.0/24` ada, dan DNS tertulis di `/etc/resolv.conf`. Uji resolusi dengan `getent hosts <nama-di-lab>` atau `dig +short example.com @192.0.2.1` bila jaringan mengizinkan. Bila DNS tidak terjangkau karena lab offline, catat kegagalan pada lapisan DNS dan tetap verifikasi isi konfigurasi resolver.

> [!WARNING]
> Mengaktifkan `lab-static` pada antarmuka yang sama dapat memutus sesi SSH. Lakukan dari konsol hypervisor atau sesi cadangan dan siapkan snapshot `sebelum-lab-12`.

## Langkah 4: Pastikan profil dipakai saat boot

```bash
sudo nmcli connection modify lab-static connection.autoconnect yes
sudo nmcli connection modify ens192-auto connection.autoconnect no
```

Setelah reboot dari konsol, login kembali dan jalankan `nmcli connection show --active`, `ip -br addr`, dan `ping -c 3 <nama-server-di-lab>`. Koneksi aktif harus `lab-static`, kedua alamat tetap menempel, dan host masih bisa dijangkau.

## Langkah 5: Ubah hostname dan pulihkan

```bash
sudo hostnamectl set-hostname lab-net01.lab.example.com
hostnamectl --static
```

Catat perubahan ini, lalu kembalikan semuanya:

```bash
sudo nmcli connection modify lab-static connection.autoconnect no
sudo nmcli connection modify ens192-auto connection.autoconnect yes
sudo nmcli connection up ens192-auto
sudo hostnamectl set-hostname <hostname-awal>
sudo sed -i '/private/d' /etc/hosts
sudo nmcli connection delete lab-static
nmcli connection show
```

Verifikasi alamat, rute, DNS, dan hostname kembali sesuai catatan awal. Bila koneksi SSH terputus dan tidak dapat disambung, gunakan konsol hypervisor.

## Kriteria verifikasi

- Keadaan awal tercatat lengkap sebelum perubahan, termasuk alamat MAC dan nama profil aktif.
- Profil `lab-static` memiliki alamat `192.0.2.50/24`, alamat kedua `10.0.1.1/24`, gateway, dua DNS, rute `198.51.100.0/24`, dan autoconnect yang diatur sesuai tahap.
- Saat aktif, `ip -br addr`, `ip route`, dan `/etc/resolv.conf` menunjukkan nilai yang diminta, dan `getent hosts private` berhasil.
- Setelah reboot, profil statis menjadi koneksi aktif.
- Hostname berubah dan berhasil dipulihkan.
- Profil asli kembali aktif, konektivitas ke gateway berhasil, dan `lab-static` sudah dihapus.

## Pembersihan dan pemulihan

Jika akses SSH terputus, masuk lewat konsol hypervisor lalu jalankan `sudo nmcli connection up ens192-auto` atau kembalikan snapshot `sebelum-lab-12`. Jangan menghapus profil yang sedang aktif dan hindari restart seluruh NetworkManager sebagai langkah pertama. Pastikan `lab-static` sudah dihapus, hostname awal aktif, dan entri `/etc/hosts` tambahan sudah bersih.

Pelajaran terkait: [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan), dan [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama).
