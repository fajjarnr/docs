# Guided Exercise: Konfigurasi OpenSSH

Latihan ini membiasakan Anda memeriksa konfigurasi efektif `sshd` dan menerapkan perubahan kecil lewat drop-in, tanpa mematikan login password agar akses tidak terkunci. Anda memerlukan VM RHEL 9 dengan akses `sudo`, sesi SSH kedua yang tetap terbuka, dan akses konsol sebagai cadangan.

## Tujuan dan persiapan

Tujuan latihan adalah membaca drop-in yang ada, menulis drop-in baru di `/etc/ssh/sshd_config.d/`, memvalidasi dengan `sshd -t`, memuat ulang dengan `reload`, lalu mengembalikan semula. Pastikan `sshd` aktif dan catat konfigurasi awal:

```bash
systemctl is-active sshd
sudo ls -l /etc/ssh/sshd_config.d/
sudo sshd -T | grep -Ei 'maxauthtries|x11forwarding|clientalive'
```

Contoh output (nilai dapat berbeda):

```text
maxauthtries 6
x11forwarding no
clientaliveinterval 0
clientalivecountmax 3
```

## Langkah 1: Periksa direktif yang sudah diatur

Cari tahu apakah direktif yang akan diubah sudah muncul di file utama atau drop-in:

```bash
sudo grep -RniE 'maxauthtries|x11forwarding|clientalive' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
```

Ingat bahwa `Include /etc/ssh/sshd_config.d/*.conf` berada di awal `sshd_config` dan direktif pertama yang berlaku.

## Langkah 2: Tulis drop-in

Buat `/etc/ssh/sshd_config.d/01-lab-tuning.conf` dengan `sudo tee`:

```bash
sudo tee /etc/ssh/sshd_config.d/01-lab-tuning.conf > /dev/null <<'EOF'
MaxAuthTries 3
X11Forwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
EOF
```

## Langkah 3: Validasi dan muat ulang

```bash
sudo sshd -t && echo "konfigurasi valid"
sudo sshd -T | grep -Ei 'maxauthtries|x11forwarding|clientalive'
sudo systemctl reload sshd
```

Nilai efektif harus menunjukkan `maxauthtries 3`, `x11forwarding no`, `clientaliveinterval 300`, dan `clientalivecountmax 2`.

## Langkah 4: Uji sesi baru dan rollback

Tanpa menutup sesi lama, buka sesi SSH baru dan pastikan login masih berhasil. Untuk mengembalikan keadaan semula:

```bash
sudo rm -f /etc/ssh/sshd_config.d/01-lab-tuning.conf
sudo sshd -t
sudo systemctl reload sshd
sudo sshd -T | grep -Ei 'maxauthtries|x11forwarding|clientalive'
```

## Kriteria verifikasi

- `sshd -t` sukses sebelum dan sesudah reload.
- `sshd -T` menampilkan nilai baru saat drop-in aktif dan nilai awal setelah drop-in dihapus.
- Sesi SSH baru tetap dapat login setelah reload.
- Sesi lama tidak pernah ditutup selama pengujian.

## Pembersihan dan pemulihan

Drop-in sudah dihapus pada Langkah 4. Pastikan `ls /etc/ssh/sshd_config.d/` mengembalikan daftar file seperti sebelum latihan. Latihan ini tidak mengubah `/etc/ssh/sshd_config` dan tidak mematikan autentikasi password.

> [!WARNING]
> Jangan menutup sesi SSH lama sebelum sesi baru terbukti berhasil. Jika sesi baru gagal, pulihkan drop-in melalui sesi lama, jalankan `sudo sshd -t`, lalu `sudo systemctl reload sshd`. Jika semua sesi hilang, gunakan konsol hypervisor atau snapshot.

Pelajaran terkait: [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh) dan [Lab: Mengonfigurasi dan Mengamankan SSH](/system-administration/080-lab-mengonfigurasi-dan-mengamankan-ssh).
