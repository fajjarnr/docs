# Membuat Laporan Diagnostik

Saat masalah server perlu dieskalasi ke Red Hat Support, tim dukungan membutuhkan gambaran lengkap tentang konfigurasi, log, paket, dan kondisi sistem. Utilitas `sos` mengumpulkan informasi tersebut ke satu arsip yang konsisten. Pelajaran ini membahas pembuatan, verifikasi, peninjauan, dan pengiriman laporan diagnostik dengan aman.

## Apa yang dikumpulkan sos report

`sos report` menjalankan plugin pengumpul yang membaca konfigurasi jaringan, systemd, storage, paket terpasang, log, kernel, dan layanan aktif. Hasilnya dikemas menjadi arsip `.tar.xz` di `/var/tmp` dengan kepemilikan root dan izin ketat. Format ini memudahkan engineer dukungan mereproduksi kondisi server tanpa harus bertanya ulang satu per satu.

Pastikan paket `sos` terpasang dan ruang `/var/tmp` cukup. Laporan bisa mencapai puluhan atau ratusan MB pada server sibuk.

```bash
rpm -q sos || sudo dnf install sos
df -h /var/tmp
```

## Membuat laporan

Jalankan `sos report` dengan `sudo`. Mode interaktif meminta konfirmasi dan nomor tiket; `--batch` menghasilkan arsip tanpa pertanyaan:

```bash
sudo sos report --batch
```

Jika sudah memiliki nomor kasus dukungan, sertakan agar tercantum di nama arsip:

```bash
sudo sos report --batch --case-id=<nomor-tiket>
```

Contoh output (nama, ukuran, dan hash dapat berbeda):

```text
Your sos report has been generated and saved in:
/var/tmp/sosreport-servera-01234567-2026-12-21-qmtnqng.tar.xz
Size     16.51MiB
Owner    root
sha256   bf303917b689b13f0c059116d9ca55e341d5fadcd3f1473bef7299c4ad2a7f4f
```

Untuk beberapa node sekaligus, `sos collect --nodes=...` menjalankan pengumpulan dari satu host yang memiliki akses SSH ke node lain. Opsi `--upload` dapat mengirim laporan langsung ke kasus Red Hat setelah arsip dibuat, tetapi hanya gunakan setelah tiket dibuka dan pengiriman disetujui.

> [!WARNING]
> Laporan sos memuat konfigurasi, nama host, alamat IP, dan potensi data sensitif. Tinjau organisasi dan kebijakan privasi sebelum mengirimkannya ke pihak luar. Jangan mengirim arsip lewat kanal publik atau melampirkannya ke email tanpa persetujuan.

## Memverifikasi arsip

Cocokkan nama, ukuran, dan nilai sha256 dengan keluaran perintah. Anda dapat menghitung ulang hash dan melihat daftar isi tanpa mengekstrak:

```bash
sudo ls -lh /var/tmp/sosreport-*.tar.xz
sudo sha256sum /var/tmp/sosreport-*.tar.xz
sudo tar -tJf /var/tmp/sosreport-*.tar.xz | head -20
sudo tar -tJf /var/tmp/sosreport-*.tar.xz | grep -E 'etc/|var/log/' | head -20
```

`tar -t` hanya mendaftar isi, sedangkan `-J` menandakan kompresi xz. Jangan mengekstrak arsip ke direktori yang dapat dibaca semua user. Jika organisasi meminta obfuscation, pelajari opsi `--clean` pada `sos report` dan uji hasilnya sebelum dikirim.

## Menyimpan dan mengirim

Kirim arsip melalui portal dukungan Red Hat atau unggahan yang disediakan kasus. Simpan salinan di direktori terbatas hanya selama kasus berlangsung, lalu hapus setelah kasus selesai agar data konfigurasi tidak menumpuk. Catat nama file dan hash di tiket supaya engineer dapat mencocokkan arsip yang diterima.

Sertakan juga kronologi singkat: waktu kejadian, gejala, perintah yang sudah dicoba, dan perubahan terakhir pada sistem. Laporan sos melengkapi catatan itu, bukan menggantikannya.

## Checklist

- [ ] Paket `sos` tersedia dan `/var/tmp` memiliki ruang cukup.
- [ ] `sos report --batch` dijalankan dengan `sudo` dan nomor tiket bila ada.
- [ ] Nama file, ukuran, dan sha256 arsip diverifikasi.
- [ ] Isi arsip ditinjau sesuai kebijakan sebelum dikirim.
- [ ] Arsip dikirim lewat kanal resmi dan dihapus setelah tidak diperlukan.

Pelajaran terkait: [Menganalisis dan Mengelola Server Jarak Jauh](/system-administration/112-menganalisis-dan-mengelola-server-jarak-jauh), [Guided Exercise: Laporan Diagnostik](/system-administration/115-guided-exercise-laporan-diagnostik), dan [Mendeteksi dan Menyelesaikan Masalah dengan Red Hat Insights](/system-administration/116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights).
