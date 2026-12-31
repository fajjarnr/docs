# Filosofi Kustomize

Jika Helm menghasilkan YAML lewat bahasa templat seperti Go, **Kustomize** memakai strategi *overlay* deklaratif. Anda mulai dari berkas Kubernetes YAML yang valid dan lengkap disebut **Base**. Untuk menyesuaikan Production, Anda tidak menyisipkan placeholder ke berkas asal, melainkan membuat lapisan **Overlay** yang menambal Base.

## Tiga prinsip

- **Tanpa templat:** tidak ada tag `{{ .Values }}`, sehingga berkas tetap YAML valid kapan saja dan mudah diperiksa alat linting keamanan.
- **Alat native:** Kustomize tersedia langsung di `kubectl kustomize` dan `oc apply -k`, tanpa CLI tambahan.
- **Aturan no-fork:** manifest upstream dapat disesuaikan tanpa mengubah sumber aslinya, sehingga pembaruan hulu tetap mudah.

Kustomize adalah komposisi, bukan generasi: ia menumpuk perubahan di atas manifest yang sudah ada alih-alih membangunnya dari nol.

## Checklist

- [ ] Saya membedakan *generation* Helm dan *composition* Kustomize.
- [ ] Saya memahami aturan *no-fork* untuk manifest upstream.
- [ ] Saya mengetahui perintah `kubectl kustomize` dan `oc apply -k`.

Pelajaran terkait: [Anatomi Proyek Kustomize](/advanced-gitops/049-anatomi-proyek-kustomize).
