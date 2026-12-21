# Membaca Pesan Error dan Mencari Solusi

Pesan error adalah petunjuk, bukan hukuman. Administrator yang efektif membaca pesan sampai selesai, memeriksa kode keluar, lalu menelusuri dokumentasi lokal sebelum mencari di internet. Pelajaran ini membahas pola error yang sering muncul dan urutan pemeriksaan yang masuk akal.

```mermaid
flowchart TD
    A[Pesan error] --> B[Baca sampai akhir]
    B --> C[Periksa exit code]
    C --> D[Cek log sistem]
    D --> E[Bantuan lokal man dan help]
    E --> F[Cari di dokumentasi resmi]
    F --> G[Uji perbaikan di lab]
```

## Pola error yang sering muncul

- `command not found`: perintah tidak ada di `PATH` atau paket belum terpasang. Periksa `echo "$PATH"`, `rpm -q <paket>`, dan `dnf provides "*/<nama-perintah>"`.
- `Permission denied`: user tidak punya izin atau SELinux menolak. Periksa `ls -l`, `namei -l /path/file`, dan log audit. Jangan langsung mengubah izin menjadi 777.
- `No such file or directory`: path salah atau file belum ada. Periksa dengan `ls -l` dan `realpath`.
- `No space left on device`: ruang atau inode habis. Periksa `df -h` dan `df -i`, lalu cari file besar dengan `du`.
- `Invalid option` atau `unrecognized option`: opsi salah ketik atau tidak didukung versi ini. Bandingkan dengan `--help` dan `man`.
- `Address already in use`: port dipakai proses lain. Periksa dengan `ss -tulpn`.

## Bantuan lokal sebelum internet

Baca ulang pesan dan catat nama perintah, opsi, serta path yang disebut. Lalu jalankan `perintah --help`, `man perintah`, atau `man 5 konfigurasi` untuk format file. Jika namanya tidak diingat, `apropos kata | grep -i topik` atau `man -k topik` membantu. Dasar membaca halaman manual ada di [Menggunakan man dan Dokumentasi Lokal](/system-administration/020-man-dan-dokumentasi).

```bash
cp --help | grep -A2 -- "--archive"
man 5 sshd_config
apropos "sort lines"
```

Dokumentasi paket di `/usr/share/doc/<paket>` sering memuat contoh yang lebih dekat dengan versi terpasang. Periksa juga `rpm -qd <paket>` untuk daftar file dokumentasi milik paket.

## Periksa log dan exit code

Banyak perintah diam saat gagal. Simpan kode keluarnya segera:

```bash
systemctl status sshd
echo $?
journalctl -u sshd -n 20 --no-pager
journalctl -xe --no-pager | tail -n 30
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl status sshd
sshd.service - OpenSSH server daemon
     Loaded: loaded (/usr/lib/systemd/system/sshd.service; enabled; preset: enabled)
     Active: failed (Result: exit-code)
    Process: 4512 ExecStart=/usr/sbin/sshd -D $OPTIONS (code=exited, status=1/FAILURE)
$ echo $?
3
```

Untuk layanan yang gagal start, `systemctl status` menampilkan baris log terakhir dan kode keluar; `systemctl show -p ExecMainStatus sshd` memberi nilai yang sama untuk dicatat. Untuk skrip, aktifkan `set -e` agar berhenti pada kegagalan pertama, atau tangkap kode dengan `if ! perintah; then echo "gagal: $?"; fi`. Bandingkan waktu kejadian di log dengan waktu Anda menjalankan perintah, karena log dari jam lain bisa menyesatkan.

Saat mencari di internet, gunakan pesan error lengkap dalam tanda kutip, tambahkan versi RHEL dan nama paket. Utamakan dokumentasi Red Hat atau halaman manual proyek, bukan forum lama yang mungkin membahas versi berbeda. Catat apa yang sudah dicoba agar tidak mengulang langkah yang sama. Untuk mengumpulkan bukti dan membuka tiket dukungan, lihat [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat) dan [Dukungan Red Hat dan Bertanya Efektif](/system-administration/021-support-dan-bertanya-efektif).

> [!TIP]
> Simpan output lengkap dan waktu kejadian di file catatan agar mudah dilampirkan saat bertanya atau membuka tiket.

## Checklist

- [ ] Baca pesan sampai akhir dan identifikasi nama perintah, opsi, serta path.
- [ ] Cek `PATH`, izin, ruang disk, dan port sesuai jenis error.
- [ ] Simpan exit code dan periksa log sistem sebelum menyimpulkan penyebab.
- [ ] Cari solusi dengan konteks versi RHEL 9, lalu uji di lab.

Pelajaran terkait: [Menggunakan man dan Dokumentasi Lokal](/system-administration/020-man-dan-dokumentasi), [Dukungan Red Hat dan Bertanya Efektif](/system-administration/021-support-dan-bertanya-efektif), dan [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat).
