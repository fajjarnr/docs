# Mengapa Pengemasan Penting untuk OpenShift

Pada lingkungan tradisional, operator cukup menjalankan `oc apply -f` pada sebuah folder YAML. Dalam alur GitOps, kita perlu membedakan Development, Staging, dan Production tanpa menduplikasi setiap berkas untuk tiap lingkungan.

## Yang disediakan pengemasan

- **Parameterisasi:** nilai seperti batas CPU, jumlah replika, atau URL Route diisi per lingkungan.
- **Versi infrastruktur:** konfigurasi infrastruktur diberi versi seperti kode aplikasi.
- **Standarisasi:** deployment mengikuti satu pola yang konsisten di banyak klaster OpenShift.

Pengemasan mengubah YAML statis menjadi templat dinamis yang dapat dipakai ulang. Berkas hasil *render* yang tersimpan di Git menjadi kontrak antara Git dan OpenShift yang terus dibandingkan pengontrol GitOps dengan keadaan klaster.

## Checklist

- [ ] Saya menyebutkan tiga manfaat pengemasan untuk multi-lingkungan.
- [ ] Saya memahami peran hasil render berversi sebagai kontrak Git dan klaster.

Pelajaran terkait: [Nilai Strategis Pengemasan](/advanced-gitops/044-nilai-strategis-pengemasan).
