# Hierarki Objek Tekton

Tekton tersusun seperti balok bertingkat. Setiap lapisan memiliki tanggung jawab dan padanan resource Kubernetes tersendiri.

| Objek | Peran |
| --- | --- |
| **Step** | Unit terkecil: satu perintah, misalnya `mvn clean install` atau `buildah bud`, yang berjalan dalam satu image kontainer. |
| **Task** | Kumpulan Step yang berjalan berurutan dalam **satu Pod**. Karena berada di Pod yang sama, seluruh Step berbagi jaringan, volume, dan siklus hidup. |
| **Pipeline** | Alur tingkat tinggi yang merangkai beberapa Task, menentukan urutan lewat `runAfter` atau paralelisme, dan membentuk *Directed Acyclic Graph* (DAG). |

## Definisi versus eksekusi

Pemisahan antara "apa yang dilakukan" dan "kapan dilakukan" merupakan kunci pengelolaan skala besar:

| Definisi (templat dapat dipakai ulang) | Eksekusi (satu instance) |
| --- | --- |
| `Task`: cara membangun aplikasi Java | `TaskRun`: membangun `Payment-Service` sekarang |
| `Pipeline`: alur standar Dev ke Stage | `PipelineRun`: menjalankan alur untuk PR #402 |

Tim mendefinisikan Task seperti `git-clone` atau `build-image` sekali, lalu menggabungkannya ke berbagai Pipeline. Objek `TaskRun` dan `PipelineRun` menyediakan jejak audit untuk setiap eksekusi.

## Checklist

- [ ] Saya membedakan Step, Task, Pipeline, TaskRun, dan PipelineRun.
- [ ] Saya memahami bahwa Step dalam satu Task berbagi Pod yang sama.
- [ ] Saya memahami peran `runAfter` dan DAG.

Pelajaran terkait: [Aliran Data dan Persistensi](/advanced-gitops/059-aliran-data-dan-persistensi).
