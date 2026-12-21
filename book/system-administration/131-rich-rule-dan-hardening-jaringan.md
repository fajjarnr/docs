# Rich Rule dan Hardening Jaringan

Setelah memahami [zone dan service](/system-administration/130-firewalld-zone-dan-service), Anda perlu aturan yang lebih spesifik: hanya subnet tertentu yang boleh SSH, atau satu antarmuka dipindahkan ke zone internal. Pelajaran ini membahas rich rule, source, panic mode, hubungan firewalld dengan nftables, serta kebersihan permukaan serangan.

## Rich rule untuk aturan spesifik

Rich rule memungkinkan aturan lebih rinci tanpa menulis nftables langsung. Contoh membatasi SSH hanya dari subnet admin:

```bash
sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --list-rich-rules
```

Contoh output (nilai dapat berbeda):

```text
$ sudo firewall-cmd --list-rich-rules
rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept
$ sudo firewall-cmd --zone=public --list-all
public (active)
  target: default
  services: cockpit dhcpv6-client
  rich rules:
	rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept
```

Evaluasi rich rule dan service dalam zone dapat diringkas sebagai berikut:

```mermaid
flowchart TD
    A[Paket masuk ke zone] --> B{Cocok rich rule?}
    B -->|Ya| C[Accept]
    B -->|Tidak| D{Service atau port cocok?}
    D -->|Ya| E[Accept]
    D -->|Tidak| F[Drop oleh target zone]
```

Ada beberapa hal yang perlu dipahami. Rich rule dengan `accept` hanya menambah pengecualian; jika service `ssh` masih terbuka untuk semua, aturan ini tidak membatasi apa pun. Untuk benar-benar membatasi, hapus service `ssh` dari zone terlebih dahulu, lalu tambahkan rich rule. Lakukan dengan akses konsol siap, karena urutan yang salah memutus sesi Anda. Untuk membuang aturan, gunakan teks aturan yang sama:

```bash
sudo firewall-cmd --permanent --zone=public --remove-rich-rule='rule family="ipv4" source address="192.0.2.0/24" service name="ssh" accept'
```

> [!WARNING]
> Pastikan rich rule permanen sudah terpasang dan diuji sebelum menghapus service `ssh` dari zone. Salah ketik alamat subnet atau urutan yang terbalik dapat mengunci semua akses SSH; siapkan akses konsol dan uji dari klien di dalam serta luar subnet.

Anda juga bisa memasukkan subnet ke zone tertentu sebagai source, dan memindahkan antarmuka ke zone lain:

```bash
sudo firewall-cmd --permanent --zone=internal --add-source=192.0.2.0/24
sudo firewall-cmd --permanent --zone=internal --change-interface=eth1
sudo firewall-cmd --reload
sudo firewall-cmd --zone=internal --list-all
```

Setiap perubahan aturan uji dari klien di dalam dan di luar subnet yang dimaksud. Jika salah, kembalikan lewat pengujian yang sama, bukan dengan asumsi.

## Panic mode

Panic mode memblokir semua lalu lintas masuk dan keluar, termasuk SSH. Gunakan hanya saat Anda yakin punya akses lokal dan benar-benar perlu mengisolasi mesin, misalnya saat dugaan kebocoran data:

```bash
sudo firewall-cmd --panic-on
sudo firewall-cmd --panic-off
sudo firewall-cmd --query-panic
```

Jika diaktifkan dari SSH, koneksi Anda langsung putus. Rencanakan akses konsol sebelum memakainya.

> [!WARNING]
> `firewall-cmd --panic-on` memblokir semua lalu lintas masuk dan keluar, termasuk SSH dan akses aplikasi. Jika dijalankan dari sesi SSH, koneksi langsung terputus dan Anda hanya bisa mematikannya lewat konsol lokal.

## Firewalld dan nftables

Firewalld di RHEL 9 memakai nftables sebagai backend. Aturan yang Anda buat lewat `firewall-cmd` diterjemahkan ke ruleset nftables yang bisa diperiksa:

```bash
sudo nft list ruleset
```

Jangan mencampur perubahan langsung dengan `nft` dan firewalld pada waktu yang sama. Firewalld dapat menimpa aturan manual saat reload. Jika butuh aturan khusus, utamakan rich rule atau direct rule firewalld. Jika Anda mematikan firewalld, Anda bertanggung jawab penuh atas ruleset nftables, termasuk persistensi dan urutan saat boot.

## Kebersihan permukaan serangan

Firewall bukan pengganti hardening layanan. Periksa port yang mendengarkan:

```bash
sudo ss -tulpn
```

Tutup layanan yang tidak dipakai dengan `systemctl disable --now <nama-layanan>`, lalu hapus paketnya jika tidak diperlukan. Batasi akses administratif ke jaringan manajemen, gunakan SSH key dan nonaktifkan login root langsung bila kebijakan mengizinkan (lihat [Hardening sshd](/system-administration/051-hardening-sshd)). Perbarui paket secara rutin dan tinjau aturan firewall berkala. Catat setiap port yang dibuka beserta alasannya, agar aturan lama tidak menumpuk tanpa pemilik.

## Checklist hardening

- [ ] Rich rule diuji dari klien di dalam dan di luar subnet.
- [ ] Service ssh tidak lagi terbuka untuk umum saat rich rule membatasi.
- [ ] Panic mode hanya dipakai dengan akses konsol tersedia.
- [ ] Aturan nftables tidak dicampur manual dengan firewalld.
- [ ] Hanya layanan yang diperlukan yang mendengarkan di jaringan.

Pelajaran terkait: [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service), [Merencanakan Firewall dan Mengaudit Port Terbuka](/system-administration/132-audit-firewall-dan-port), dan [Hardening sshd](/system-administration/051-hardening-sshd).
