# Guided Exercise: Repositori DNF

Latihan ini membuat repositori lokal sederhana, mendaftarkannya ke DNF, lalu menguji perintah `dnf config-manager` untuk menonaktifkan dan mengaktifkan kembali repo tersebut. Semua perubahan dilakukan pada direktori sementara dan file repo khusus lab.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menjelaskan sumber repo, membuat file `.repo`, dan membuktikan status enabled atau disabled lewat DNF. Siapkan VM RHEL 9 dengan repo aktif dan akses `sudo`. Pelajari konsepnya di [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).

```bash
dnf repolist --enabled
rpm -q dnf-plugins-core createrepo_c || true
```

Jika `dnf-plugins-core` atau `createrepo_c` belum terpasang, pasang dengan `sudo dnf install dnf-plugins-core createrepo_c`.

## Langkah 1: Siapkan direktori repo lokal

```bash
sudo mkdir -p /var/tmp/repo-lab
sudo createrepo_c /var/tmp/repo-lab
sudo ls -l /var/tmp/repo-lab/repodata | head
```

Direktori kosong tetap menghasilkan metadata `repodata`. Repo ini belum berisi paket, tetapi cukup untuk menguji konfigurasi dan status.

## Langkah 2: Buat file repo

Gunakan `sudo tee` agar isi ditulis sebagai root ke `/etc/yum.repos.d/`:

```bash
sudo tee /etc/yum.repos.d/local-lab.repo >/dev/null <<'EOF'
[local-lab]
name=Local Lab Repository
baseurl=file:///var/tmp/repo-lab
enabled=1
gpgcheck=0
EOF
```

Perhatikan `gpgcheck=0`; ini hanya untuk repo kosong di lab. Pada repo berisi paket produksi, `gpgcheck` harus `1` dengan kunci yang benar.

## Langkah 3: Aktifkan, matikan, dan aktifkan kembali

```bash
sudo dnf makecache
dnf repolist --all | grep local-lab
sudo dnf config-manager --disable local-lab
dnf repolist --all | grep local-lab
sudo dnf config-manager --enable local-lab
dnf repolist --enabled | grep local-lab
```

Saat dinonaktifkan, `local-lab` tidak lagi muncul di `dnf repolist --enabled` dan barisnya di file repo berubah menjadi `enabled=0`. File `/etc/yum.repos.d/local-lab.repo` tetap ada. Saat diaktifkan kembali, repo muncul lagi:

Contoh output (nilai dapat berbeda):

```text
$ dnf repolist --enabled | grep local-lab
local-lab            Local Lab Repository
```

Jika `grep` tidak menghasilkan baris setelah `--disable`, itu bukti repo nonaktif, bukan kegagalan perintah.

## Langkah 4: Periksa sumber paket dari repo resmi

```bash
dnf info tree 2>/dev/null | grep -E 'Name|Repository' || true
```

Catat nama repo resmi yang terlihat. Ini menunjukkan format baris `Repository` yang dapat Anda pakai untuk memeriksa asal paket lain.

## Kriteria verifikasi

- `/etc/yum.repos.d/local-lab.repo` ada dan berisi blok `[local-lab]`.
- `dnf repolist --enabled` menampilkan `local-lab` pada akhir latihan.
- Perintah `--disable` menghilangkan `local-lab` dari `--enabled`, dan `--enable` mengembalikannya.
- `/var/tmp/repo-lab/repodata` berisi metadata hasil `createrepo_c`.

## Pembersihan dan pemulihan

Hapus definisi dan direktori repo lab setelah selesai:

```bash
sudo rm /etc/yum.repos.d/local-lab.repo
sudo rm -r /var/tmp/repo-lab
sudo dnf clean all
sudo dnf makecache
```

Jika Anda tidak ingin `createrepo_c` tertinggal, hapus dengan `sudo dnf remove createrepo_c`, tetapi jangan menghapus `dnf-plugins-core` karena banyak perintah DNF lain memakainya. Jika repo resmi sempat berubah, periksa `dnf repolist --enabled` dan pulihkan sesuai status langganan.

Pelajaran terkait: [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Lab: Paket Software](/system-administration/102-lab-paket-software).
