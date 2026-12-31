# Paradoks Rahasia GitOps

Inti GitOps adalah infrastruktur deklaratif: repositori Git mewakili keadaan klaster yang diinginkan secara tepat. Ini menimbulkan konflik keamanan yang disebut **Secret Paradox**.

## Tiga akar masalah

- **Visibilitas versus kerahasiaan:** Git dirancang untuk transparansi, versi, dan riwayat. Rahasia dirancang untuk tidak terlihat dan berumur pendek.
- **Risiko paparan permanen:** rahasia yang pernah di-commit tetap hidup selamanya di riwayat commit meskipun berkasnya sudah dihapus.
- **Mitos pengkodean:** Kubernetes Secret hanya berupa Base64. Base64 adalah format penyandian data, bukan enkripsi, dan siapa pun dapat mendekodenya seketika.

## Peran Secret Management System (SMS)

SMS menjadi sumber kebenaran eksternal untuk data sensitif. Dalam alur GitOps, fungsinya adalah:

| Fungsi | Penjelasan |
| --- | --- |
| Memisahkan isi dari manifest | Git menyimpan *referensi* seperti jalur atau nama kunci; nilai sensitif tinggal di SMS. |
| Akses berbasis identitas | SMS memverifikasi identitas Pod lewat ServiceAccount Kubernetes, bukan kata sandi statis. |
| Tata kelola dan audit | SMS mencatat controller atau Pod mana yang meminta rahasia dan kapan. |
| Manajemen siklus hidup | Rotasi dan kedaluwarsa kredensial berlangsung tanpa mengubah Git. |
| Penyimpanan terpusat | Satu sumber kebenaran untuk kredensial semua lingkungan. |
| Akses terkendali | Kebijakan RBAC menentukan siapa atau Pod mana yang boleh membaca rahasia tertentu. |
| Rahasia dinamis | Menghasilkan kredensial berumur pendek, misalnya kata sandi database 15 menit. |

SMS menjaga manifest Git tetap bersih sementara nilai sensitif disuntikkan hanya saat deployment atau runtime.

## Checklist

- [ ] Saya menjelaskan paradoks antara transparansi Git dan kerahasiaan kredensial.
- [ ] Saya memahami mengapa Base64 bukan enkripsi.
- [ ] Saya menyebutkan peran penunjuk rahasia dan autentikasi berbasis identitas.

Pelajaran terkait: [Nilai Strategis SMS](/advanced-gitops/071-nilai-strategis-sms).
