# GitOps vs. CI/CD Tradisional

Banyak tim sudah memakai pipeline CI/CD dengan Jenkins, GitLab CI, atau GitHub Actions. Perbedaan GitOps terletak pada siapa yang mendorong perubahan ke lingkungan target dan di mana kredensial produksi disimpan.

## Dua model deploy

| Aspek | CI/CD tradisional (*push*) | GitOps (*pull*) |
| --- | --- | --- |
| Pemicu deploy | Pipeline mengirim hasil build ke klaster | Agen di dalam klaster menarik perubahan dari Git |
| Kredensial produksi | Berada di server CI | Tidak keluar dari klaster; agen hanya butuh akses baca repositori |
| Penanganan *drift* | Pipeline tahu apa yang terakhir dikirim, bukan keadaan klaster saat ini | Agen terus membandingkan dan memperbaiki penyimpangan |
| Risiko utama | Server CI yang dikompromikan memberi akses administratif ke produksi | Akses tulis ke klaster dapat dipertahankan tetap tertutup |

## Alur *push* pada CI/CD tradisional

Pengembang melakukan commit kode. Server CI menjalankan tes, membangun artefak seperti image kontainer, lalu mendorong perubahan ke lingkungan target. Agar bisa melakukan itu, server CI memerlukan kredensial administratif produksi. Jika server CI dikompromikan, penyerang memperoleh akses yang luas ke lingkungan tersebut. Pipeline juga tidak memantau keadaan klaster secara berkelanjutan, sehingga perubahan manual yang menyimpang tidak selalu terdeteksi.

## Alur *pull* pada GitOps

Pengembang melakukan commit kode atau konfigurasi. Pipeline CI menjalankan tes dan membangun artefak, lalu langkah terakhirnya memperbarui berkas deklaratif di repositori Git, misalnya tag image pada berkas YAML. Di dalam klaster, agen GitOps seperti Argo CD atau Flux memantau repositori. Saat menemukan perbedaan antara keadaan di Git dan keadaan klaster, agen menarik perubahan itu dan menyelaraskan klaster.

Kredensial klaster tetap berada di dalam klaster. Agen hanya memerlukan akses baca ke repositori. Agen juga terus memperbaiki perubahan manual yang tidak tercatat, sehingga Git selalu menjadi sumber kebenaran.

## Inti perbedaan

Model *push* mengirim perubahan dari luar ke lingkungan target. Model *pull* menempatkan agen di dalam lingkungan target yang secara berkala menyelaraskan dirinya dengan Git. Perbedaan ini berdampak langsung pada keamanan dan keandalan.

## Checklist

- [ ] Saya dapat menjelaskan perbedaan model *push* dan *pull*.
- [ ] Saya tahu di mana kredensial produksi berada pada masing-masing model.
- [ ] Saya memahami mengapa agen di dalam klaster mencegah *configuration drift*.

Pelajaran terkait: [GitOps dan Infrastructure as Code](/advanced-gitops/010-gitops-dan-iac), [Alur Kerja GitOps dalam Aksi](/advanced-gitops/013-alur-kerja-gitops).
