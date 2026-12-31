# Integrasi Git Aman: SSH vs. PAT

Saat pipeline mengambil kode dari repositori privat, ada dua pilihan autentikasi utama:

| Metode | Karakter |
| --- | --- |
| **SSH Key** | Pasangan kunci kriptografis. Kunci privat disimpan di Kubernetes Secret dan kunci publik didaftarkan ke penyedia Git. Sangat aman, tetapi lebih sulit dikelola pada skala besar. |
| **Personal Access Token (PAT)** | Kata sandi khusus dengan cakupan halus, misalnya hanya membaca kode dari satu proyek tanpa izin menghapus repo atau mengubah pengaturan. |

## Pencocokan otomatis lewat anotasi

Pada CI tradisional, setiap job harus diberitahu secara manual kredensial mana yang dipakai. Di Tekton, cukup tambahkan anotasi pada Secret:

```yaml
metadata:
  annotations:
    tekton.dev/git-0: https://github.com/my-org
```

Saat Task menjalankan `git-clone`, Tekton Credential Helper memeriksa URL target. Jika cocok dengan anotasi, kredensial disuntikkan otomatis hanya ke kontainer tersebut.

## Manfaat organisasi

- **Risiko kebocoran lebih rendah:** Task Build tidak pernah melihat kredensial yang dipakai Task Deploy.
- **Pemeliharaan sederhana:** rotasi token cukup memperbarui satu Secret Kubernetes; semua pipeline untuk domain itu mengikuti perubahan.
- **Audit dan kepatuhan:** hubungan antara pipeline dan bagian infrastruktur yang diaksesnya mudah ditelusuri.
- **Skalabilitas:** seribu repositori tidak memerlukan logika kustom per proyek selama pencocokan berbasis domain.

Pencocokan kredensial berbasis domain menerapkan *least privilege*: rahasia hanya muncul pada Task yang tepat pada saat yang tepat.

## Checklist

- [ ] Saya membandingkan SSH Key dan PAT untuk autentikasi Git.
- [ ] Saya menjelaskan peran anotasi `tekton.dev/git-0`.
- [ ] Saya menyebutkan manfaat rotasi token terpusat dan audit.

Pelajaran terkait: [Keamanan dan Integrasi Eksternal](/advanced-gitops/060-keamanan-dan-integrasi-eksternal), [RBAC dan Scoping](/advanced-gitops/062-rbac-dan-scoping).
