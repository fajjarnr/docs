import type { ChapterQuiz } from './types';

export const k8sQuizzes: Record<string, ChapterQuiz> = {
  'k8s-runtime': {
    chapterId: 'k8s-runtime',
    title: 'Kubernetes sebagai runtime',
    questions: [
      {
        id: 'k8s-runtime-q1',
        prompt: 'Apa perbedaan peran readinessProbe dan livenessProbe pada sebuah Pod?',
        options: [
          'Readiness me-restart container saat gagal, sedangkan liveness mengeluarkan Pod dari endpoint Service.',
          'Readiness mengeluarkan Pod dari endpoint Service saat belum siap, sedangkan liveness me-restart container yang gagal.',
          'Keduanya hanya melaporkan status ke dashboard tanpa tindakan otomatis.',
          'Readiness hanya berjalan sekali saat Pod dibuat, sedangkan liveness berjalan terus-menerus.',
        ],
        answer: 1,
        explanation:
          'Readiness menentukan apakah Pod menerima trafik lewat endpoint Service, sedangkan liveness memicu restart container oleh kubelet ketika gagal.',
        lesson: '00-objek-inti',
      },
      {
        id: 'k8s-runtime-q2',
        prompt: 'Apa yang terjadi pada Pod yang melampaui limit memori dan bagaimana scheduler memakai requests?',
        options: [
          'Container hanya di-throttle, dan scheduler mengabaikan requests saat menempatkan Pod.',
          'Pod otomatis dipindahkan ke node lain, dan requests hanya dicatat untuk laporan biaya.',
          'Limit memori hanya berlaku saat autoscaling, sedangkan requests menentukan batas keras CPU.',
          'Container dapat di-OOMKill karena melebihi limit, sementara scheduler memakai requests untuk memilih node.',
        ],
        answer: 3,
        explanation:
          'Melebihi limit memori dapat membuat container di-OOMKill, sedangkan requests adalah jumlah resource yang dijamin scheduler saat menempatkan Pod.',
        lesson: '00-objek-inti',
      },
      {
        id: 'k8s-runtime-q3',
        prompt: 'Apa fungsi RoleBinding dalam RBAC Kubernetes?',
        options: [
          'Memberikan izin dari Role atau ClusterRole kepada subjek seperti ServiceAccount pada Namespace tertentu.',
          'Membuat token ServiceAccount baru untuk setiap Pod di seluruh cluster.',
          'Menentukan StorageClass yang boleh dipakai oleh PersistentVolumeClaim.',
          'Mengatur jalur routing HTTP dari Ingress menuju Service.',
        ],
        answer: 0,
        explanation:
          'RoleBinding mengikat Role atau ClusterRole ke subjek di Namespace tertentu; ServiceAccount adalah identitas yang umum diberi izin dengan cara ini.',
        lesson: '01-ingress-storage-rbac',
      },
      {
        id: 'k8s-runtime-q4',
        prompt: 'Sebuah PersistentVolumeClaim memakai StorageClass dengan reclaim policy Delete. Apa konsekuensi saat PVC dihapus?',
        options: [
          'Volume backend tetap ada tetapi tidak dapat dipakai lagi sampai diimpor ulang.',
          'PVC ditolak dihapus karena volume masih terikat.',
          'Volume backend ikut dihapus sesuai kebijakan reclaim StorageClass tersebut.',
          'Isi volume dipindahkan otomatis ke PVC baru di Namespace yang sama.',
        ],
        answer: 2,
        explanation:
          'Reclaim policy Delete pada StorageClass menghapus volume backend ketika PVC dihapus, sehingga data hilang; Retain membiarkan volume tetap ada.',
        lesson: '01-ingress-storage-rbac',
      },
    ],
  },
  'k8s-delivery': {
    chapterId: 'k8s-delivery',
    title: 'Delivery dan observability',
    questions: [
      {
        id: 'k8s-delivery-q1',
        prompt: 'Setelah upgrade Helm gagal, perintah apa yang tepat untuk kembali ke revisi sebelumnya?',
        options: [
          'helm delete lalu helm install ulang dengan values default.',
          'helm template untuk merender ulang chart tanpa mengubah release.',
          'helm rollback <release> <revisi> setelah memeriksa riwayat dengan helm history.',
          'kubectl edit deployment untuk mengganti tag image secara manual.',
        ],
        answer: 2,
        explanation:
          'Helm menyimpan riwayat revisi release; helm history menampilkan revisi dan helm rollback mengembalikan release ke revisi yang dipilih.',
        lesson: '02-helm-kustomize-gitops',
      },
      {
        id: 'k8s-delivery-q2',
        prompt: 'Apa yang dimaksud dengan drift dalam alur GitOps?',
        options: [
          'Perbedaan antara state yang diinginkan di Git dan state aktual di cluster yang ditampilkan agen sebagai OutOfSync.',
          'Perbedaan versi Helm chart antara environment staging dan production.',
          'Keterlambatan pipeline CI dalam mendorong image ke registry.',
          'Selisih jumlah replika antara min dan max di HorizontalPodAutoscaler.',
        ],
        answer: 0,
        explanation:
          'Drift adalah selisih antara state yang dideklarasikan di Git dan kondisi aktual cluster; agen GitOps mendeteksinya dan merekonsiliasi bila diizinkan.',
        lesson: '02-helm-kustomize-gitops',
      },
      {
        id: 'k8s-delivery-q3',
        prompt: 'Mengapa label metrics dengan nilai tak terbatas seperti ID pengguna dapat bermasalah bagi Prometheus?',
        options: [
          'Prometheus tidak mendukung metrics berlabel sama sekali.',
          'Label tersebut membuat logs aplikasi tidak bisa dibaca kubelet.',
          'Label hanya bisa dipakai pada probe dan tidak memengaruhi time series.',
          'Jumlah time series dapat meledak mengikuti kombinasi nilai label, membebani memori dan penyimpanan.',
        ],
        answer: 3,
        explanation:
          'Setiap kombinasi nilai label membentuk time series baru, sehingga label dengan kardinalitas tinggi memperbesar jumlah time series dan beban Prometheus.',
        lesson: '03-observability-kubernetes',
      },
      {
        id: 'k8s-delivery-q4',
        prompt: 'Container dalam sebuah Pod berulang kali restart. Perintah mana yang menampilkan log dari container sebelum restart terakhir?',
        options: [
          'kubectl get events --sort-by=.lastTimestamp',
          'kubectl logs <pod> --previous',
          'kubectl describe node <node>',
          'kubectl top pod',
        ],
        answer: 1,
        explanation:
          'Opsi --previous membaca log container yang sudah di-restart, sedangkan kubectl logs tanpa opsi itu hanya menampilkan proses terbaru.',
        lesson: '03-observability-kubernetes',
      },
    ],
  },
  'platform-product': {
    chapterId: 'platform-product',
    title: 'Platform sebagai produk',
    questions: [
      {
        id: 'platform-product-q1',
        prompt: 'Apa ciri utama golden path dalam sebuah internal platform?',
        options: [
          'Jalur standar yang didukung penuh dengan template, pipeline, observability, dan baseline keamanan, disertai jalur pengecualian.',
          'Satu-satunya cara yang diizinkan tanpa kemungkinan pengecualian bagi tim mana pun.',
          'Dokumentasi berisi semua kombinasi alat yang mungkin dipilih setiap tim.',
          'Daftar tautan ke dashboard tanpa template maupun aksi self-service.',
        ],
        answer: 0,
        explanation:
          'Golden path adalah jalur opiniated yang didukung penuh untuk mengurangi beban kognitif, tetapi tetap menyediakan escape hatch untuk kebutuhan berbeda.',
        lesson: '04-golden-path-idp',
      },
      {
        id: 'platform-product-q2',
        prompt: 'Dari mana service catalog sebaiknya mengambil data kepemilikan dan dependensi layanan?',
        options: [
          'Database manual yang dikelola tim platform terpisah dari repositori.',
          'Tiket dukungan yang ditutup setelah layanan dianggap stabil.',
          'Konfigurasi Ingress yang dibaca secara berkala oleh portal.',
          'File metadata di repositori layanan, misalnya catalog-info.yaml, agar katalog dekat dengan perubahan kode.',
        ],
        answer: 3,
        explanation:
          'Katalog sebaiknya bersumber dari file di repositori layanan agar pemilik dan dependensi diperbarui bersama kode dan tidak cepat basi.',
        lesson: '04-golden-path-idp',
      },
      {
        id: 'platform-product-q3',
        prompt: 'Apa hubungan CRD dan operator pada Kubernetes?',
        options: [
          'CRD adalah pengendali yang menjalankan Pod, sedangkan operator adalah jenis Service.',
          'CRD menambahkan jenis objek baru ke API, sedangkan operator merekonsiliasi instance objek tersebut menjadi resource lain.',
          'CRD dan operator adalah nama lain untuk Deployment dan ReplicaSet.',
          'CRD menyimpan rahasia terenkripsi, sedangkan operator hanya menampilkan status di dashboard.',
        ],
        answer: 1,
        explanation:
          'CRD mendefinisikan jenis objek baru, dan operator atau controller memberi makna dengan merekonsiliasi custom resource menjadi resource Kubernetes lain.',
        lesson: '05-abstraksi-dan-guardrail',
      },
      {
        id: 'platform-product-q4',
        prompt: 'Untuk membatasi total CPU dan memori serta jumlah Pod di sebuah Namespace pada model multi-tenancy, objek apa yang tepat?',
        options: [
          'NetworkPolicy yang menolak semua trafik masuk.',
          'PersistentVolumeClaim dengan mode ReadWriteOnce.',
          'ResourceQuota di Namespace tersebut, dapat dilengkapi LimitRange untuk default per Pod.',
          'Ingress dengan pathType Exact.',
        ],
        answer: 2,
        explanation:
          'ResourceQuota membatasi total resource dan jumlah objek dalam Namespace, sedangkan LimitRange memberi default serta batas per Pod atau container.',
        lesson: '05-abstraksi-dan-guardrail',
      },
    ],
  },
};
