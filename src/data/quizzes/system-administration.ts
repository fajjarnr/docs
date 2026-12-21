import type { UnitQuiz } from './types';

export const sysadminQuizzes: Record<string, UnitQuiz> = {
  'sysadmin-server': {
    unitId: 'sysadmin-server',
    title: 'Operasi server',
    questions: [
      {
        id: 'sysadmin-server-q1',
        prompt: 'Sebelum mengaktifkan firewall dengan kebijakan default deny incoming, langkah apa yang harus dipastikan lebih dulu?',
        options: [
          'Semua port aplikasi sudah dibuka ke seluruh internet',
          'Login root sudah diaktifkan kembali sebagai cadangan',
          'Port SSH sudah diizinkan dari alamat admin agar tidak terkunci',
          'Firewall cloud sudah dinonaktifkan permanen',
        ],
        answer: 2,
        explanation:
          'Pelajaran provisioning menekankan agar port SSH diizinkan dari alamat yang tepat sebelum firewall diaktifkan, supaya operator tidak kehilangan akses.',
        lesson: '00-provisioning-dan-hardening',
      },
      {
        id: 'sysadmin-server-q2',
        prompt: 'Mengapa sinkronisasi waktu pada server perlu dijaga dengan benar?',
        options: [
          'Agar kapasitas disk tidak cepat penuh',
          'Karena TLS, token, log, dan replikasi database bergantung pada waktu yang konsisten',
          'Supaya hostname otomatis terdaftar di DNS publik',
          'Untuk mempercepat kompilasi paket saat pembaruan',
        ],
        answer: 1,
        explanation:
          'Pelajaran menyebut jam yang melenceng dapat membuat sertifikat dianggap belum atau sudah kedaluwarsa serta menyulitkan korelasi log dan replikasi.',
        lesson: '00-provisioning-dan-hardening',
      },
      {
        id: 'sysadmin-server-q3',
        prompt: 'Pada konfigurasi Nginx reverse proxy, header apa yang memberi tahu aplikasi bahwa request asli dari klien memakai HTTPS?',
        options: [
          'X-Content-Type-Options',
          'Cache-Control',
          'Host',
          'X-Forwarded-Proto',
        ],
        answer: 3,
        explanation:
          'Contoh konfigurasi di pelajaran meneruskan X-Forwarded-Proto bersama Host dan X-Forwarded-For agar aplikasi mengetahui skema asli request.',
        lesson: '01-web-server-dan-reverse-proxy',
      },
      {
        id: 'sysadmin-server-q4',
        prompt: 'Urutan yang tepat setelah mengubah konfigurasi Nginx di produksi adalah?',
        options: [
          'Jalankan nginx -t, lalu systemctl reload nginx, kemudian periksa log dan request nyata',
          'Langsung systemctl restart nginx tanpa memeriksa konfigurasi',
          'Hapus access log, lalu jalankan nginx -s stop',
          'Jalankan systemctl reload nginx lebih dulu, baru nginx -t untuk memastikan',
        ],
        answer: 0,
        explanation:
          'Pelajaran menyarankan menguji konfigurasi dengan nginx -t sebelum reload, lalu memeriksa log error dan melakukan request ke endpoint penting.',
        lesson: '01-web-server-dan-reverse-proxy',
      },
    ],
  },
  'sysadmin-reliability': {
    unitId: 'sysadmin-reliability',
    title: 'Data dan keandalan',
    questions: [
      {
        id: 'sysadmin-reliability-q1',
        prompt: 'Apa ciri utama backup logis seperti pg_dump dibandingkan backup fisik?',
        options: [
          'Menyalin file data mentah dan terikat pada versi serta arsitektur mesin',
          'Mengekspor isi database menjadi pernyataan SQL atau arsip yang portabel antar versi',
          'Hanya bisa dilakukan saat database dimatikan total',
          'Tidak bisa dipakai untuk memulihkan satu tabel saja',
        ],
        answer: 1,
        explanation:
          'Pelajaran menjelaskan backup logis mengekspor isi database sehingga portabel antar versi dan mudah dipulihkan sebagian, meski lebih lambat untuk database besar.',
        lesson: '02-database-dan-backup',
      },
      {
        id: 'sysadmin-reliability-q2',
        prompt: 'Mengapa latihan restore sebaiknya dilakukan ke lingkungan terpisah dan bukan ke database produksi?',
        options: [
          'Karena pg_restore tidak mendukung koneksi ke produksi',
          'Agar backup tidak perlu dienkripsi saat disimpan',
          'Supaya waktu pembuatan backup menjadi lebih singkat',
          'Karena perintah restore dapat menghapus atau menimpa objek yang sudah ada di database tujuan',
        ],
        answer: 3,
        explanation:
          'Pelajaran memperingatkan opsi --clean menghapus objek yang sudah ada, sehingga restore harus diuji ke database terpisah dan tidak dijalankan ke produksi tanpa persetujuan.',
        lesson: '02-database-dan-backup',
      },
      {
        id: 'sysadmin-reliability-q3',
        prompt: 'Apa kegunaan menjalankan logrotate dengan opsi -d?',
        options: [
          'Mencoba konfigurasi rotasi tanpa benar-benar memutar file log',
          'Menghapus seluruh file log secara permanen',
          'Mengirim log ke sistem terpusat secara otomatis',
          'Mengubah format log aplikasi menjadi JSON',
        ],
        answer: 0,
        explanation:
          'Pelajaran menyebut logrotate -d dipakai untuk menguji konfigurasi tanpa benar-benar memutar file sebelum menjalankannya sesuai jadwal.',
        lesson: '03-monitoring-dan-log',
      },
      {
        id: 'sysadmin-reliability-q4',
        prompt: 'Prinsip apa yang ditekankan pelajaran tentang kualitas alert?',
        options: [
          'Setiap lonjakan CPU sesaat harus langsung memicu halaman ke semua orang',
          'Alert sebaiknya tidak memiliki pemilik agar bisa ditangani siapa saja',
          'Alert dibuat berdasarkan gejala yang dirasakan pengguna, dengan pemilik dan langkah awal yang jelas',
          'Semua alert cukup dikirim ke email tanpa tautan runbook',
        ],
        answer: 2,
        explanation:
          'Pelajaran menyarankan alert berbasis gejala seperti error rate atau latensi, disertai pemilik, tingkat keparahan, dan tautan runbook agar tidak diabaikan.',
        lesson: '03-monitoring-dan-log',
      },
    ],
  },
  'sysadmin-security': {
    unitId: 'sysadmin-security',
    title: 'Keamanan dan operasi',
    questions: [
      {
        id: 'sysadmin-security-q1',
        prompt: 'Jenis record DNS apa yang tepat untuk mengarahkan www.example.com ke example.com?',
        options: [
          'MX',
          'TXT',
          'CNAME',
          'AAAA',
        ],
        answer: 2,
        explanation:
          'Pelajaran memberi contoh www.example.com memakai CNAME ke example.com, sedangkan A dan AAAA memetakan nama langsung ke alamat IP.',
        lesson: '04-tls-dan-dns',
      },
      {
        id: 'sysadmin-security-q2',
        prompt: 'Apa tujuan menjalankan certbot renew --dry-run?',
        options: [
          'Menguji mekanisme pembaruan sertifikat tanpa memakai kuota penerbitan',
          'Menerbitkan sertifikat wildcard secara permanen',
          'Menonaktifkan HSTS pada domain',
          'Mengganti nameserver domain di registrar',
        ],
        answer: 0,
        explanation:
          'Pelajaran menyebut --dry-run menguji pembaruan otomatis tanpa memakai kuota penerbitan, sehingga timer pembaruan bisa dipastikan berfungsi.',
        lesson: '04-tls-dan-dns',
      },
      {
        id: 'sysadmin-security-q3',
        prompt: 'Dalam penanganan insiden, apa peran incident commander?',
        options: [
          'Hanya menulis postmortem setelah insiden selesai',
          'Memasang patch keamanan di semua server',
          'Menjadi satu-satunya orang yang menjalankan perintah teknis',
          'Mengoordinasikan keputusan dan arah penanganan insiden',
        ],
        answer: 3,
        explanation:
          'Pelajaran menjelaskan incident commander mengoordinasikan keputusan, sementara operator menangani teknis dan komunikator memberi kabar ke pengguna serta manajemen.',
        lesson: '05-runbook-dan-insiden',
      },
      {
        id: 'sysadmin-security-q4',
        prompt: 'Bagaimana postmortem insiden yang baik menurut pelajaran?',
        options: [
          'Berfokus pada mencari siapa yang paling bersalah',
          'Berfokus pada sistem dan proses, dengan tindak lanjut konkret yang punya pemilik dan tenggat',
          'Cukup berisi ringkasan singkat tanpa garis waktu atau akar penyebab',
          'Hanya disimpan oleh operator yang menangani insiden',
        ],
        answer: 1,
        explanation:
          'Pelajaran menekankan postmortem yang tidak menyalahkan individu, memuat dampak, garis waktu, akar penyebab, dan tindakan perbaikan dengan pemilik serta tenggat.',
        lesson: '05-runbook-dan-insiden',
      },
    ],
  },
};
