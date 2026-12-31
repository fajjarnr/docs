# Keamanan Git: Rantai Penjagaan


Dalam GitOps, repositori Git berperan sebagai *control plane*. Jika penyerang mendorong satu commit yang sah, mereka pada dasarnya memperoleh hak setara cluster-admin. Karena itu pertahanan bergeser dari "percaya pada saat login" menjadi "percaya pada bukti kriptografis dan kebijakan".

Bidang `user.name` dan `user.email` pada konfigurasi Git dapat diisi apa saja, sehingga commit biasa mudah dipalsukan. Penandatanganan digital menyelesaikan masalah itu:

- Kunci privat disimpan aman di mesin pengembang, idealnya pada perangkat keras seperti YubiKey.
- Kunci publik diunggah ke penyedia Git.
- Setiap commit ditandatangani dengan kunci privat atas isi commit tersebut.
- Penyedia Git memverifikasi tanda tangan dengan kunci publik dan menandai commit sebagai *Verified*.

Pengontrol modern seperti Flux dan Argo CD dapat dikonfigurasi menolak commit yang tidak bertanda tangan. Meskipun akun di penyedia Git dikompromikan, penyerang tetap tidak bisa memicu pembaruan klaster tanpa kunci fisik yang dimiliki pengembang.

## Integritas proses lewat proteksi branch

Identitas saja tidak cukup. Cara perubahan masuk ke `main` juga harus dikunci:

- **Required linear history** melarang merge commit dan mewajibkan rebase agar log tetap bersih dan mudah diaudit.
- **Stale review dismissal** mencabut persetujuan otomatis jika pengembang mendorong perubahan tambahan ke branch yang sudah disetujui, mencegah penyisipan perubahan diam-diam.
- **CODEOWNERS** menetapkan tim peninjau untuk jalur tertentu, misalnya perubahan di `/overlays/prod/networking` wajib disetujui tim keamanan.
- **Status check gating** menjaga tombol merge tetap terkunci sampai pemindaian seperti SonarQube atau `kube-linter` dry-run mengembalikan status sukses.

## Prosedur break glass

Jika Git sedang tidak tersedia sementara klaster mengalami insiden, dibutuhkan prosedur darurat yang ditetapkan sebelumnya. Operator boleh melakukan override manual lewat `kubectl`, tetapi tindakan itu harus terdeteksi. Admission controller seperti Kyverno atau OPA dapat memberi peringatan setiap kali manusia, bukan service account GitOps, mengubah klaster agar tindakan darurat tetap tercatat.

Pipeline GitOps yang aman memperlakukan tiap commit sebagai transaksi bertanda tangan. Tidak ada satu orang pun, dan tidak ada satu akun yang dikompromikan, yang dapat mengubah produksi secara sepihak.

## Checklist

- [ ] Saya memahami alur kunci privat, kunci publik, dan status *Verified*.
- [ ] Saya menyebutkan empat kebijakan proteksi branch dan tujuannya.
- [ ] Saya memahami fungsi prosedur *break glass* dan peringatan admission controller.

Pelajaran terkait: [Pipeline GitOps: Hook dan Trigger](/advanced-gitops/030-hook-dan-trigger-pipeline), [Git sebagai Mesin GitOps](/advanced-gitops/019-git-sebagai-mesin-gitops).
