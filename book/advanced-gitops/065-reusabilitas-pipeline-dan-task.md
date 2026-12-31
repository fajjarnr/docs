# Reusabilitas Pipeline dan Task

Salah satu kekuatan Tekton bagi organisasi besar adalah prinsip DRY (*Don't Repeat Yourself*): tim tidak perlu menulis ulang logika `git-clone` atau `maven-build` untuk tiap proyek.

## Cakupan Task dan katalog

| Objek | Cakupan |
| --- | --- |
| `Task` | Satu namespace tertentu. |
| `ClusterTask` | Tersedia di semua namespace, menjadi pustaka otomasi standar lintas tim. |
| Tekton Hub | Katalog komunitas berisi Task bersertifikat untuk SonarQube, Helm, AWS, dan alat lain. |

Task dirancang menerima parameter seperti nama image atau target build agar satu logika dapat dipakai ulang oleh ratusan microservice.

## Pustaka "Gold Standard"

Alih-alih 50 tim menulis 50 cara membangun aplikasi Java, tim platform menyediakan pustaka ClusterTask bersertifikat:

- Tim keamanan menentukan cara menjalankan `container-scan`.
- Tim legal menentukan cara menjalankan `license-check`.
- Pustaka disimpan di repositori Git khusus. Saat ditemukan kerentanan pada alat build, tim platform memperbarui satu tempat dan semua pipeline yang memakainya menjadi terlindungi.

| Manfaat | Dampak strategis |
| --- | --- |
| Kepatuhan terjamin | Gerbang keamanan dan kualitas tertanam di pustaka |
| Efisiensi operasional | Perbaikan terpusat, "fix once, update everywhere" |
| Onboarding cepat | Tim baru memesan blok siap pakai alih-alih menulis YAML dari nol |
| Prediktabilitas | Semua aplikasi mengikuti jalur produksi yang sama |

Pustaka Gold Standard memindahkan tanggung jawab "bagaimana build dilakukan" dari pengembang ke tim platform.

## Checklist

- [ ] Saya membedakan Task, ClusterTask, dan Tekton Hub.
- [ ] Saya menjelaskan manfaat pustaka Gold Standard untuk kepatuhan dan pemeliharaan.
- [ ] Saya mengerjakan kuis bab 19.

Pelajaran terkait: [Pipeline-as-Code](/advanced-gitops/064-pipeline-as-code), [Perbandingan Side-by-Side](/advanced-gitops/066-perbandingan-side-by-side).
