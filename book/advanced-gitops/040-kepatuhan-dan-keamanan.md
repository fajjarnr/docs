# Kepatuhan dan Keamanan

Pada industri teratur seperti keuangan, kesehatan, dan pemerintahan, alat deployment merupakan **kontrol keamanan kritis**. Standar seperti SOC2 dan HIPAA menuntut penegakan teknis, bukan hanya dokumentasi tertulis.

## Keunggulan model pull untuk Zero Trust

CI/CD *push* seperti Jenkins atau GitHub Actions mewajibkan kredensial berhak tinggi terhadap klaster produksi berada di sistem eksternal. Jika sistem CI ditembus, klaster ikut terkompromi.

ArgoCD dan Flux membalik arahnya: kredensial tetap berada di dalam klaster, dan klaster yang menarik konfigurasi dari Git. Ini mengurangi penyebaran rahasia produksi ke pihak ketiga dan selaras dengan arsitektur Zero Trust.

## Auditabilitas dan deteksi drift

Regulasi mewajibkan bukti bahwa produksi cocok dengan konfigurasi yang telah disetujui. ArgoCD memberi audit visual real-time: auditor dapat melihat bahwa Versi A di Git memang berjalan di Klaster B. **AppProjects** membatasi tiap tim pada namespace dan repositori Git tertentu, sehingga akun pengembang yang dikompromikan tidak mudah bergerak lateral ke bagian lain klaster.

## Shift-left lewat Policy-as-Code

Rantai GitOps modern mengintegrasikan Kyverno atau OPA ke dalam proses sinkronisasi. ArgoCD dapat dikonfigurasi menggagalkan sync jika YAML di Git melanggar kebijakan, misalnya menjalankan kontainer sebagai root atau tidak menetapkan batas sumber daya.

ArgoCD berfungsi sebagai mesin kepatuhan: ia mengotomatisasi pengumpulan bukti audit dengan memastikan Git menjadi riwayat akurat 100% atas setiap perubahan di produksi.

## Checklist

- [ ] Saya menjelaskan mengapa model *pull* mengurangi risiko kebocoran kredensial klaster.
- [ ] Saya menyebutkan peran deteksi drift dan AppProjects untuk audit serta multi-tenansi.
- [ ] Saya memahami peran Kyverno atau OPA dalam menggagalkan sync yang melanggar kebijakan.
- [ ] Saya mengerjakan kuis bab 03.

Pelajaran terkait: [TCO dan Strategi](/advanced-gitops/039-tco-dan-strategi), [Referensi](/advanced-gitops/041-referensi).
