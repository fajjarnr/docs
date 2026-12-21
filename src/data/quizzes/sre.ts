import type { ChapterQuiz } from './types';

const sreChapters: ChapterQuiz[] = [
  {
    chapterId: 'sre-reliability',
    title: 'Reliability dan observability',
    questions: [
      {
        id: 'sre-reliability-q1',
        prompt: 'Mengapa SLI latency sebaiknya diukur sebagai proporsi request di bawah ambang tertentu, bukan sebagai rata-rata latency?',
        options: [
          'Karena rata-rata latency selalu lebih mahal untuk dihitung',
          'Karena rata-rata menutupi pengguna yang mengalami ekor lambat',
          'Karena histogram tidak didukung oleh metrics',
          'Karena proporsi request hanya cocok untuk ketersediaan',
        ],
        answer: 1,
        explanation: 'Latency diukur sebagai proporsi request yang selesai di bawah ambang agar pengguna dengan pengalaman lambat di ekor distribusi tidak tersembunyi oleh nilai rata-rata.',
        lesson: '00-sli-slo-error-budget',
      },
      {
        id: 'sre-reliability-q2',
        prompt: 'Sebuah layanan memiliki SLO ketersediaan 99,9 persen dan mencatat 1 persen request gagal dalam satu jam. Berapa burn rate pada jam tersebut?',
        options: ['0,1', '1', '10', '100'],
        answer: 2,
        explanation: 'Error budget SLO 99,9 persen adalah 0,1 persen, sehingga 1 persen kegagalan dalam satu jam berarti burn rate 1 dibagi 0,1, yaitu 10.',
        lesson: '00-sli-slo-error-budget',
      },
      {
        id: 'sre-reliability-q3',
        prompt: 'Kerangka RED untuk layanan yang menerima request terdiri atas metrik apa saja?',
        options: [
          'Rate, Errors, dan Duration',
          'Utilization, Saturation, dan Errors',
          'Request, Endpoint, dan Dependency',
          'Retries, Exceptions, dan Delays',
        ],
        answer: 0,
        explanation: 'RED mencakup Rate, Errors, dan Duration untuk layanan yang menerima request, sedangkan USE dipakai untuk resource seperti CPU dan disk.',
        lesson: '01-observability-signal',
      },
      {
        id: 'sre-reliability-q4',
        prompt: 'Mengapa menaruh user_id atau request_id sebagai label metrics berbahaya?',
        options: [
          'Karena label tersebut membuat query menjadi lebih lambat hanya di browser',
          'Karena kardinalitasnya sangat tinggi sehingga jumlah seri waktu bisa meledak',
          'Karena metrics tidak mendukung label bertipe teks',
          'Karena label tersebut membuat trace kehilangan parent',
        ],
        answer: 1,
        explanation: 'Label dengan nilai unik tinggi seperti user_id atau request_id menciptakan kardinalitas besar yang membengkakkan penyimpanan metrics; detail per request sebaiknya disimpan di log atau trace.',
        lesson: '01-observability-signal',
      },
    ],
  },
  {
    chapterId: 'sre-incidents',
    title: 'Insiden dan perubahan',
    questions: [
      {
        id: 'sre-incidents-q1',
        prompt: 'Apa prioritas utama saat menangani insiden menurut bab incident response?',
        options: [
          'Memulihkan layanan lebih dulu, lalu melakukan analisis mendalam setelah stabil',
          'Menemukan akar masalah secara lengkap sebelum melakukan tindakan apa pun',
          'Menulis postmortem sebelum layanan pulih',
          'Mengganti incident commander di tengah insiden',
        ],
        answer: 0,
        explanation: 'Mitigasi seperti rollback atau failover dilakukan lebih dulu untuk memulihkan layanan, sedangkan investigasi akar masalah dilakukan setelah kondisi stabil.',
        lesson: '02-insiden-dan-oncall',
      },
      {
        id: 'sre-incidents-q2',
        prompt: 'Apa tugas utama incident commander dalam insiden besar?',
        options: [
          'Memperbaiki bug di kode aplikasi sendiri',
          'Mengoordinasikan respons, membagi tugas, dan menjaga fokus pada mitigasi',
          'Menulis seluruh pembaruan status untuk pelanggan',
          'Menyusun laporan postmortem selama insiden berlangsung',
        ],
        answer: 1,
        explanation: 'Incident commander mengoordinasikan respons, menetapkan dan memperbarui severity, membagi tugas, serta menjaga diskusi tetap pada mitigasi.',
        lesson: '02-insiden-dan-oncall',
      },
      {
        id: 'sre-incidents-q3',
        prompt: 'Mengapa canary release sebaiknya membandingkan metrik versi baru dengan baseline versi lama pada periode yang sama?',
        options: [
          'Karena angka absolut error rate tidak pernah berguna',
          'Karena canary hanya boleh dijalankan saat traffic sepi',
          'Karena baseline membuat rollback otomatis tidak diperlukan',
          'Karena lonjakan traffic harian bisa disalahartikan sebagai masalah versi baru',
        ],
        answer: 3,
        explanation: 'Perbandingan dengan baseline pada periode yang sama memisahkan dampak perubahan dari variasi traffic seperti lonjakan pagi hari.',
        lesson: '03-release-reliability',
      },
      {
        id: 'sre-incidents-q4',
        prompt: 'Apa risiko utama deployment freeze yang panjang?',
        options: [
          'Perubahan menumpuk dan dirilis sekaligus setelah freeze sehingga risikonya justru lebih besar',
          'Tim tidak bisa melakukan deployment sama sekali setelah freeze berakhir',
          'Rollback otomatis berhenti bekerja selama freeze',
          'Feature flag tidak bisa diubah selama freeze',
        ],
        answer: 0,
        explanation: 'Freeze panjang menahan perubahan sehingga menumpuk, termasuk perbaikan kritis, lalu dirilis bersamaan dengan risiko lebih besar; lebih baik membatasi jenis perubahan berisiko tinggi.',
        lesson: '03-release-reliability',
      },
    ],
  },
  {
    chapterId: 'sre-scale',
    title: 'Kapasitas dan perbaikan',
    questions: [
      {
        id: 'sre-scale-q1',
        prompt: 'Layanan memiliki 50.000 pengguna aktif pada jam puncak, masing-masing mengirim 12 request per menit. Berapa perkiraan RPS puncak?',
        options: ['600 RPS', '1.000 RPS', '10.000 RPS', '60.000 RPS'],
        answer: 2,
        explanation: '50.000 pengguna dikali 12 request per menit sama dengan 600.000 request per menit, atau 10.000 request per detik.',
        lesson: '04-kapasitas-dan-load-test',
      },
      {
        id: 'sre-scale-q2',
        prompt: 'Apa tujuan stress test dalam perencanaan kapasitas?',
        options: [
          'Memastikan skrip load test bisa berjalan',
          'Mengetahui titik jenuh dan cara sistem gagal saat beban melewati kapasitas',
          'Mengukur kebocoran memori selama berhari-hari pada beban normal',
          'Menguji lonjakan traffic tiba-tiba untuk autoscaling',
        ],
        answer: 1,
        explanation: 'Stress test menaikkan beban melewati kapasitas untuk mengetahui titik jenuh dan pola kegagalan sistem, berbeda dari smoke, soak, atau spike test.',
        lesson: '04-kapasitas-dan-load-test',
      },
      {
        id: 'sre-scale-q3',
        prompt: 'Manakah yang memenuhi kriteria toil?',
        options: [
          'Investigasi insiden baru yang penyebabnya belum diketahui',
          'Mendesain arsitektur layanan untuk tahun depan',
          'Menjalankan skrip pemulihan yang sama secara manual setiap minggu',
          'Berdiskusi dengan pemilik produk tentang prioritas SLO',
        ],
        answer: 2,
        explanation: 'Toil adalah pekerjaan manual, berulang, dan bisa diotomasi tanpa memberi nilai baru permanen, seperti menjalankan skrip pemulihan yang sama tiap minggu.',
        lesson: '05-automasi-dan-perbaikan',
      },
      {
        id: 'sre-scale-q4',
        prompt: 'Apa manfaat utama game day?',
        options: [
          'Menggantikan seluruh kebutuhan monitoring di produksi',
          'Menguji deteksi alert, runbook, dan koordinasi tim di lingkungan yang aman',
          'Menaikkan target SLO tanpa perlu pengukuran',
          'Menghitung biaya infrastruktur bulanan',
        ],
        answer: 1,
        explanation: 'Game day sengaja menimbulkan gangguan terencana untuk memverifikasi alert, runbook, otomasi, dan koordinasi peran sebelum insiden nyata terjadi.',
        lesson: '05-automasi-dan-perbaikan',
      },
    ],
  },
];

export const sreQuizzes: Record<string, ChapterQuiz> = Object.fromEntries(
  sreChapters.map((quiz) => [quiz.chapterId, quiz]),
);
