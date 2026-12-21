# Guided Exercise: Investigasi Paket RPM

Latihan ini memeriksa paket yang sudah terpasang tanpa mengubah sistem. Anda akan membaca metadata paket, menemukan file konfigurasi dan pemiliknya, memverifikasi integritas, lalu menyimpan ringkasan investigasi.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menggunakan query RPM untuk menjawab pertanyaan operasional tentang paket terpasang. Siapkan VM RHEL 9 dengan akses user biasa dan `sudo`. Paket contoh adalah `openssh-server`; bila belum terpasang, gunakan paket lain yang ada di sistem.

```bash
rpm -q openssh-server
mkdir -p ~/latihan-rpm
```

## Langkah 1: Baca identitas paket

```bash
rpm -qi openssh-server
rpm -q --provides openssh-server
```

Catat nama, versi, rilis, arsitektur, waktu instalasi, dan penyedia biner `sshd`. Pastikan versi yang tampil berasal dari rilis `el9`.

## Langkah 2: Telusuri file dan pemiliknya

```bash
rpm -ql openssh-server | head -20
rpm -qc openssh-server
rpm -qf /etc/ssh/sshd_config
rpm -qf "$(command -v sshd)"
```

`rpm -qc` menampilkan file konfigurasi paket, dan `rpm -qf` membuktikan path mana yang dimiliki `openssh-server`. Simpan hasilnya, termasuk jika file konfigurasi sudah pernah Anda ubah pada pelajaran SSH.

## Langkah 3: Verifikasi integritas

```bash
sudo rpm -V openssh-server
echo "exit code: $?"
```

Jika tidak ada baris keluaran, semua file cocok dengan database RPM. Jika muncul baris seperti `S.5....T. /etc/ssh/sshd_config`, catat nama filenya dan pahami bahwa perubahan pada file konfigurasi adalah wajar. Jangan mengubah file sistem untuk menghilangkan keluaran verifikasi.

## Langkah 4: Periksa kunci dan tulis laporan

```bash
rpm -qa 'gpg-pubkey*'
```

Tulis ringkasan ke file laporan. File ini milik user sehingga tidak memerlukan `sudo`:

```bash
cat > ~/latihan-rpm/laporan.txt <<'EOF'
Paket     :
Versi     :
Pemilik   :
Konfigurasi:
Verifikasi:
Catatan   :
EOF
```

Isi setiap kolom dengan hasil perintah sebelumnya, lalu tampilkan kembali dengan `cat ~/latihan-rpm/laporan.txt`.

## Kriteria verifikasi

- `rpm -qf "$(command -v sshd)"` menampilkan paket pemilik biner.
- `rpm -qc openssh-server` menampilkan `/etc/ssh/sshd_config`.
- Laporan memuat identitas paket, daftar file konfigurasi, dan hasil `rpm -V`.
- `test -s ~/latihan-rpm/laporan.txt && echo lengkap` mencetak `lengkap`.

## Pembersihan dan pemulihan

Latihan ini hanya membaca database RPM dan tidak mengubah paket atau konfigurasi. Jika laporan tidak diperlukan lagi, hapus direktori kerja:

```bash
rm -r ~/latihan-rpm
```

Jika Anda sempat mengedit file konfigurasi untuk menguji verifikasi, pulihkan dari backup atau instal ulang paket dengan `sudo dnf reinstall openssh-server` setelah yakin aman.

Pelajaran terkait: [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
