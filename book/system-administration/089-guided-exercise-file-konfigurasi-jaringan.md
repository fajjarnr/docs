# Guided Exercise: File Konfigurasi Jaringan

Latihan ini menambah alamat pada profil jaringan lewat suntingan langsung berkas keyfile, lalu memuat ulang konfigurasi dengan `nmcli connection reload` dan menguji konektivitas antarhost memakai alamat baru. Anda memerlukan VM RHEL 9 dengan akses `sudo` dan akses konsol hypervisor; untuk uji dua host, siapkan VM kedua dengan pengaturan serupa.

## Tujuan dan persiapan

Tujuan latihan adalah menemukan berkas keyfile sebuah profil, mencadangkannya, menambah alamat kedua lewat kunci `address2`, memuat ulang, memverifikasi hasil di kernel, lalu menguji ping antar dua VM sebelum kembali ke keadaan semula. Nama antarmuka bisa berbeda antar platform karena ditentukan jenis bus dan urutan deteksi saat boot, jadi petakan dari alamat MAC dengan `ip link`. Catat keadaan awal:

```bash
nmcli device status
nmcli connection show --active
ip -br addr
```

Contoh memakai perangkat `ens192`, profil aktif `ens192-auto`, dan profil uji `lab-keyfile` dengan alamat `192.0.2.60/24`. Sesuaikan nama dan alamat dengan lab Anda.

> [!WARNING]
> Mengaktifkan profil uji pada antarmuka yang sama dapat memutus sesi SSH. Lakukan dari konsol hypervisor atau sesi cadangan.

## Langkah 1: Buat profil dan temukan berkas keyfile

Buat profil tanpa mengaktifkannya, lalu cari nama filenya:

```bash
sudo nmcli connection add type ethernet con-name lab-keyfile ifname ens192 \
  ipv4.method manual ipv4.addresses 192.0.2.60/24 \
  ipv4.gateway 192.0.2.1 ipv4.dns "192.0.2.1" \
  connection.autoconnect no
nmcli -f NAME,FILENAME connection show lab-keyfile
```

Contoh output (nilai dapat berbeda):

```text
NAME         FILENAME
lab-keyfile  /etc/NetworkManager/system-connections/lab-keyfile.nmconnection
```

## Langkah 2: Cadangkan dan sunting keyfile

Cadangkan berkas ke `/root`, simpan UUID profil ke variabel shell, lalu tulis ulang isinya dengan `sudo tee`. Di sini alamat diubah dan alamat kedua `10.0.1.1/24` ditambahkan di bawah `address1`:

```bash
sudo cp /etc/NetworkManager/system-connections/lab-keyfile.nmconnection /root/lab-keyfile.nmconnection.bak
UUID=$(nmcli -g connection.uuid connection show lab-keyfile)
sudo tee /etc/NetworkManager/system-connections/lab-keyfile.nmconnection > /dev/null <<EOF
[connection]
id=lab-keyfile
uuid=$UUID
type=ethernet
interface-name=ens192
autoconnect=false

[ethernet]

[ipv4]
method=manual
address1=192.0.2.61/24,192.0.2.1
address2=10.0.1.1/24
dns=192.0.2.1;1.1.1.1;

[ipv6]
method=auto
EOF
sudo chown root:root /etc/NetworkManager/system-connections/lab-keyfile.nmconnection
sudo chmod 600 /etc/NetworkManager/system-connections/lab-keyfile.nmconnection
```

Pastikan `echo "$UUID"` menampilkan UUID sebelum menjalankan `sudo tee`. Bila kosong, periksa nama profil dengan `nmcli connection show`. Kunci `address2` adalah cara keyfile menyimpan alamat tambahan; alamat ketiga memakai `address3`.

## Langkah 3: Reload dan verifikasi

```bash
sudo nmcli connection reload
nmcli -f TYPE,FILENAME,NAME connection
nmcli connection show lab-keyfile | grep -E 'ipv4\.addresses|ipv4\.dns|ipv4\.method'
```

Nilai yang diharapkan adalah `192.0.2.61/24` dan `10.0.1.1/24`, DNS `192.0.2.1,1.1.1.1`, dan metode `manual`. Bila profil hilang dari daftar, periksa `sudo journalctl -u NetworkManager -n 30 --no-pager`.

## Langkah 4: Uji aktivasi dan konektivitas

Dari konsol, aktifkan profil dan periksa alamat di kernel:

```bash
sudo nmcli connection up lab-keyfile
ip -br addr show ens192
```

Kedua alamat harus muncul pada antarmuka. Untuk menguji jaringan baru, lakukan suntingan serupa pada VM kedua dengan alamat `10.0.1.2/24` sebagai `address2`, reload, lalu aktifkan koneksinya. Dari VM kedua, ping alamat `10.0.1.1`, dan sebaliknya ping `10.0.1.2` dari VM pertama:

```bash
ping -c 3 10.0.1.1
```

Keberhasilan ping membuktikan alamat tambahan benar-benar aktif dan bisa dijangkau, bukan sekadar tercantum di berkas.

## Langkah 5: Kembalikan keadaan semula

```bash
sudo nmcli connection up ens192-auto
sudo nmcli connection delete lab-keyfile
nmcli connection show --active
```

Alamat dan profil asli harus kembali seperti catatan awal. Hapus cadangan `/root/lab-keyfile.nmconnection.bak` bila tidak diperlukan.

## Kriteria verifikasi

- Berkas keyfile memiliki izin `600` milik root dan UUID yang unik.
- Setelah `nmcli connection reload`, profil `lab-keyfile` muncul dengan alamat `192.0.2.61/24`, alamat kedua `10.0.1.1/24`, dan dua server DNS.
- Saat aktif, `ip -br addr` menampilkan kedua alamat.
- Ping antar alamat `10.0.1.1` dan `10.0.1.2` berhasil jika latihan dijalankan pada dua VM.
- Setelah rollback, profil asli aktif dan `lab-keyfile` sudah dihapus.

## Pembersihan dan pemulihan

Bila profil uji tidak dapat dihapus atau sesi terputus, masuk lewat konsol lalu jalankan `sudo nmcli connection up ens192-auto`, `sudo nmcli connection delete lab-keyfile`, dan hapus cadangan. Jangan menghapus profil asli. Bila VM ingin dikembalikan bersih, kembalikan snapshot sebelum latihan.

Pelajaran terkait: [Mengedit File Konfigurasi Jaringan](/system-administration/088-mengedit-file-konfigurasi-jaringan) dan [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line).
