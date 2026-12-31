# Helm vs. Kustomize: Analisis Perbandingan

Pemilihan antara Helm dan Kustomize sebaiknya didasarkan pada kompleksitas aplikasi dan kebutuhan tim platform, bukan pada preferensi pribadi.

| Fitur | Helm | Kustomize |
| --- | --- | --- |
| Filosofi | *Templating*, menghasilkan YAML | *Patching*, memodifikasi YAML |
| Logika | Mendukung loop, `if/else`, dan fungsi | Hanya patch deklaratif |
| Kurva belajar | Lebih tinggi, perlu memahami Go Template | Lebih rendah, tetap dalam YAML standar |
| Versi | Riwayat rilis dan rollback bawaan | Mengandalkan riwayat Git |
| Aplikasi pihak ketiga | Sangat baik untuk *community charts* | Lebih cocok untuk aplikasi internal bespoke |
| Perkakas | CLI Helm atau plugin Argo CD | Native di `kubectl` dan `oc` |

## Kapan memilih Helm

- Membangun **produk** yang dipakai banyak tim dengan kebutuhan berbeda.
- Manifest membutuhkan logika bersyarat, misalnya jumlah `PersistentVolume` yang ditentukan oleh sebuah nilai.
- Memanfaatkan ekosistem Chart komunitas seperti PostgreSQL atau Redis.

## Kapan memilih Kustomize

- Ingin menjaga manifest tetap YAML murni agar mudah diaudit dan di-*lint*.
- Perubahan antar lingkungan terbatas pada tag image, jumlah replika, atau patch kecil.
- Menerapkan aturan *no-fork* terhadap manifest upstream.

Helm adalah *package manager* untuk aplikasi kompleks yang dapat dipakai ulang. Kustomize adalah alat konfigurasi untuk pengelolaan lingkungan yang sederhana dan deklaratif.

## Checklist

- [ ] Saya membandingkan Helm dan Kustomize dari sisi logika, versi, dan perkakas.
- [ ] Saya menyebutkan kasus penggunaan ideal masing-masing alat.

Pelajaran terkait: [Pola Hibrid](/advanced-gitops/052-pola-hibrid-helm-dan-kustomize).
