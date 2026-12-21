# Mengedit File Konfigurasi Jaringan

NetworkManager menyimpan setiap profil koneksi sebagai file keyfile di `/etc/NetworkManager/system-connections/` dengan ekstensi `.nmconnection`. `nmcli` menulis file ini secara otomatis, tetapi administrator kadang perlu menyuntingnya langsung, misalnya untuk menyalin profil ke server lain atau memperbaiki nilai yang tidak tersedia lewat `nmcli`. Pelajaran ini membahas struktur keyfile, izin file, dan cara memuat ulang perubahan dengan aman.

## Lokasi dan izin file keyfile

File keyfile hanya boleh dibaca dan ditulis root. NetworkManager mengabaikan profil dengan izin yang salah atau pemilik selain root. Setelah menyunting, jaga kepemilikan `root:root` dan mode `600`.

```bash
sudo ls -l /etc/NetworkManager/system-connections/
nmcli -f TYPE,FILENAME,NAME connection
```

Contoh output (nilai dapat berbeda):

```text
$ sudo ls -l /etc/NetworkManager/system-connections/
-rw-------. 1 root root 412 Dec 21 09:14 ens192-static.nmconnection
$ nmcli -f TYPE,FILENAME,NAME connection
TYPE      FILENAME                                                       NAME
ethernet  /etc/NetworkManager/system-connections/ens192-static.nmconnection  ens192-static
```

Nama file tidak harus sama dengan nama koneksi. `nmcli connection show <nama>` mencocokkan nilai `id` di bagian `[connection]`, sedangkan `connection show <nama-file>` dapat mencocokkan nama file tanpa ekstensi.

## Struktur keyfile

Keyfile terdiri dari bagian dalam tanda kurung siku yang sesuai dengan `nm-settings`. Bagian `[connection]` menyimpan identitas, tipe, antarmuka, dan autoconnect. Bagian `[ipv4]` menyimpan metode, alamat, gateway, DNS, dan rute.

```ini
[connection]
id=ens192-static
uuid=4f1c7a6e-2b8d-4c9a-9e10-6c2d3f4a5b6c
type=ethernet
interface-name=ens192
autoconnect=false

[ethernet]

[ipv4]
method=manual
address1=192.0.2.50/24,192.0.2.1
dns=192.0.2.1;1.1.1.1;
dns-search=lab.example.com;
may-fail=false

[ipv6]
method=auto
```

`address1=<alamat>/<prefix>,<gateway>` menggabungkan alamat dan gateway pada satu baris. `dns` dipisahkan titik koma dan diakhiri titik koma. `method=manual` berarti statis, sedangkan `auto` berarti DHCP. UUID harus unik di host; jika menyalin profil dari mesin lain, buat UUID baru atau salin profil dengan `nmcli connection add`.

> [!WARNING]
> Kesalahan sintaks, nama direktif yang salah, atau izin file yang tidak `600` membuat NetworkManager mengabaikan profil. Selalu cadangkan file sebelum menyunting dan periksa hasilnya dengan `nmcli connection show` setelah reload.

## Menyunting dan memuat ulang

Jangan memakai redirect `sudo ... >` untuk menulis file milik root. Gunakan editor dengan `sudo`, atau tulis ulang isi file sepenuhnya dengan `sudo tee`. Setelah file berubah, beri tahu NetworkManager dengan `connection reload`, lalu verifikasi profil terbaca:

```bash
sudo tee /etc/NetworkManager/system-connections/ens192-static.nmconnection > /dev/null <<'EOF'
[connection]
id=ens192-static
uuid=4f1c7a6e-2b8d-4c9a-9e10-6c2d3f4a5b6c
type=ethernet
interface-name=ens192
autoconnect=false

[ethernet]

[ipv4]
method=manual
address1=192.0.2.50/24,192.0.2.1
dns=192.0.2.1;1.1.1.1;
may-fail=false

[ipv6]
method=auto
EOF
sudo chown root:root /etc/NetworkManager/system-connections/ens192-static.nmconnection
sudo chmod 600 /etc/NetworkManager/system-connections/ens192-static.nmconnection
sudo nmcli connection reload
nmcli -f TYPE,FILENAME,NAME connection
```

`nmcli connection reload` membaca ulang semua file keyfile tanpa me-restart NetworkManager. Perubahan baru berlaku di kernel setelah profil diaktifkan ulang dengan `sudo nmcli connection up ens192-static`. Jika profil tidak muncul setelah reload, periksa `sudo journalctl -u NetworkManager -n 30 --no-pager` untuk pesan kesalahan sintaks atau izin.

Contoh output (nilai dapat berbeda):

```text
$ sudo nmcli connection reload
$ nmcli -f NAME,DEVICE connection show --active
NAME           DEVICE
ens192-static  ens192
```

> [!WARNING]
> `nmcli connection reload` saja tidak mengubah alamat yang sedang aktif. Mengaktifkan ulang profil dapat memutus sesi SSH, jadi lakukan dari konsol hypervisor atau sesi cadangan.

> [!TIP]
> Untuk membuat keyfile baru tanpa mengetik seluruh bagian, gunakan `nmcli connection add ...` terlebih dahulu, lalu sunting file yang dihasilkan. Cara ini menjamin UUID, tipe, dan sintaks awal sudah benar.

## Checklist

- [ ] File keyfile berada di `/etc/NetworkManager/system-connections/` dengan izin `600` milik root.
- [ ] Perubahan ditulis dengan `sudo tee` atau editor ber-`sudo`, bukan redirect biasa.
- [ ] `nmcli connection reload` dijalankan setelah setiap suntingan manual.
- [ ] Profil terbaca di `nmcli -f TYPE,FILENAME,NAME connection` dan nilai efektif diverifikasi.
- [ ] Aktivasi ulang dilakukan dengan mempertimbangkan risiko putusnya sesi SSH.

Pelajaran terkait: [Guided Exercise: File Konfigurasi Jaringan](/system-administration/089-guided-exercise-file-konfigurasi-jaringan), [Mengonfigurasi Jaringan dari Command Line](/system-administration/086-mengonfigurasi-jaringan-dari-command-line), dan [Mengonfigurasi Hostname dan Resolusi Nama](/system-administration/090-mengonfigurasi-hostname-dan-resolusi-nama).
