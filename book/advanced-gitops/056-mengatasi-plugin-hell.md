# Mengatasi "Plugin Hell"

Pada Jenkins, plugin menjadi jantung platform: plugin menghubungkan sistem ke Git, menjalankan Maven, atau melakukan deploy ke cloud. Ketergantungan itu kerap berujung pada **Plugin Hell**.

## Tiga masalah plugin terpusat

| Masalah | Penjelasan |
| --- | --- |
| Konflik dependensi | Proyek A butuh pustaka bersama versi 1.0 dan Proyek B butuh versi 2.0. Keduanya tidak dapat dipenuhi dalam satu JVM. |
| Ketakutan saat update | Karena plugin bersifat global, memperbarui satu plugin untuk menambal CVE dapat merusak banyak pipeline tak terkait. |
| Hambatan penskalaan | Semakin banyak plugin, server pusat makin berat, lambat, dan rawan crash serta menjadi titik kegagalan tunggal. |

## Pendekatan Tekton: kontainer sebagai lingkungan eksekusi

- **Step immutable:** alat diganti dengan image kontainer. Tim yang membutuhkan versi AWS CLI atau pustaka Python tertentu cukup merujuk image itu.
- **Tanpa state global:** tidak ada plugin global. Proyek A memakai image Node.js 14 dan Proyek B memakai Node.js 18 di klaster yang sama tanpa saling memengaruhi.
- **Perkakas berversi:** karena image dirujuk di YAML, "tooling" dapat dikontrol versinya seperti kode aplikasi.

| Fitur | Plugin terpusat (Jenkins) | Step berkontainer (Tekton) |
| --- | --- | --- |
| Cakupan | Global, memengaruhi semua proyek | Lokal, hanya memengaruhi Task itu |
| Pembaruan | Berisiko dan manual | Aman, inkremental |
| Konsistensi | Sulit dijaga antar agent | Dijamin oleh image kontainer |

Plugin Hell adalah akibat dari state global bersama. Tekton menghilangkannya dengan menjadikan setiap langkah terisolasi, dapat direproduksi, dan aman diperbarui.

## Checklist

- [ ] Saya menyebutkan tiga akibat Plugin Hell.
- [ ] Saya menjelaskan bagaimana image kontainer menggantikan plugin global.
- [ ] Saya mengerjakan kuis bab 17.

Pelajaran terkait: [Ekosistem Kubernetes](/advanced-gitops/057-ekosistem-kubernetes).
