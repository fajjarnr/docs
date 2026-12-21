# Lab: Mengonfigurasi dan Mengamankan SSH

Lab ini membatasi akses SSH dengan drop-in: root tidak boleh login langsung, password tidak diterima, dan hanya grup tertentu yang boleh masuk. Karena perubahan ini bisa mengunci administrator, seluruh latihan wajib dilakukan di VM lab dengan snapshot dan akses konsol.

## Tujuan

- Menulis drop-in `sshd_config` yang membatasi login root dan password.
- Membatasi user yang boleh login dengan `AllowGroups`.
- Memvalidasi konfigurasi sebelum reload dan menguji akses lewat sesi baru.
- Menyiapkan rollback tanpa menutup sesi lama.

## Persiapan

- VM RHEL 9 dengan akses konsol hypervisor yang sudah diuji.
- Snapshot bernama `sebelum-lab-11` dibuat sebelum perubahan.
- Autentikasi kunci untuk user non-root dengan hak `sudo` sudah berhasil, misalnya user `budi`. Siapkan juga user cadangan di grup yang sama bila memungkinkan.
- Satu sesi SSH ke VM tetap terbuka selama seluruh latihan.

Catat konfigurasi efektif dan daftar drop-in yang ada:

```bash
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|kbdinteractiveauthentication|allowusers|allowgroups'
sudo ls -l /etc/ssh/sshd_config.d/
sudo grep -RniE 'permitrootlogin|passwordauthentication|kbdinteractiveauthentication|allowgroups' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
```

> [!WARNING]
> Jangan menutup sesi SSH lama atau memakai `systemctl restart sshd` selama pengujian. Jika sesi baru gagal, pulihkan drop-in lewat sesi lama, jalankan `sudo sshd -t`, lalu `sudo systemctl reload sshd`.

## Langkah 1: Siapkan grup sshusers

Buat grup dan masukkan user uji Anda:

```bash
sudo groupadd sshusers
sudo usermod -aG sshusers budi
id budi
```

Grup baru terbaca pada sesi login baru. Pastikan user Anda juga memiliki hak `sudo` dan kunci publik sudah terpasang di `~/.ssh/authorized_keys`.

## Langkah 2: Tulis drop-in hardening

Bila direktori sudah berisi drop-in yang mengatur direktif sama, gunakan nama file yang urut lebih awal. Tulis file drop-in dengan `sudo tee`:

```bash
sudo tee /etc/ssh/sshd_config.d/01-hardening-lab.conf > /dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowGroups sshusers
EOF
```

## Langkah 3: Validasi dan reload

```bash
sudo sshd -t && echo "konfigurasi valid"
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|pubkeyauthentication|allowgroups'
sudo systemctl reload sshd
```

Contoh output (nilai dapat berbeda):

```text
konfigurasi valid
permitrootlogin no
passwordauthentication no
pubkeyauthentication yes
allowgroups sshusers
```

## Langkah 4: Uji akses lewat sesi baru

Tanpa menutup sesi lama, buka sesi baru dari workstation dan uji tiga hal:

```bash
ssh budi@192.0.2.10 hostname
ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password budi@192.0.2.10
ssh root@192.0.2.10
```

Login kunci sebagai `budi` harus berhasil dan user harus dapat menjalankan `sudo`. Login dengan password dan login root harus ditolak dengan pesan yang menyebut `publickey` atau permission denied. Jika ada user uji di luar `sshusers`, login user itu juga harus ditolak.

Periksa log server:

```bash
sudo journalctl -u sshd -n 40 --no-pager
```

Temukan bukti `Accepted publickey` dan penolakan yang diuji.

## Kriteria verifikasi

- Drop-in ada, `sshd -t` sukses, dan `sshd -T` menunjukkan `permitrootlogin no`, `passwordauthentication no`, `pubkeyauthentication yes`, dan `allowgroups sshusers`.
- Sesi baru sebagai user di `sshusers` berhasil dengan kunci dan mendapat hak `sudo`.
- Login root dan login dengan metode password ditolak.
- Sesi lama tetap terbuka selama pengujian dan tidak ada restart `sshd`.
- Hasil perintah uji dan potongan log dicatat.

## Pembersihan dan pemulihan

Untuk mengembalikan konfigurasi awal lewat sesi lama:

```bash
sudo rm -f /etc/ssh/sshd_config.d/01-hardening-lab.conf
sudo sshd -t
sudo systemctl reload sshd
```

Jika ingin menghapus user dari grup, jalankan `sudo gpasswd -d budi sshusers` dan `sudo groupdel sshusers` setelah drop-in dihapus. Jika semua sesi SSH hilang, login lewat konsol hypervisor atau kembalikan snapshot `sebelum-lab-11`. Setelah pemulihan, uji login password atau kunci lama tetap bekerja sebelum menutup sesi terakhir.

> [!CAUTION]
> Pastikan kunci publik sudah terpasang dan diuji sebelum menutup sesi lama. Perubahan `PasswordAuthentication no` dan `KbdInteractiveAuthentication no` yang salah dapat menghilangkan semua jalur login.

Pelajaran terkait: [Menyesuaikan Konfigurasi Layanan OpenSSH](/system-administration/078-menyesuaikan-konfigurasi-layanan-openssh) dan [Ringkasan](/system-administration/081-ringkasan).
