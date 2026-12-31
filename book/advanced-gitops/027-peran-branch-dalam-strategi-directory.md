# Peran Branch dalam Strategi Berbasis Directory

Jika direktori menentukan lingkungan, untuk apa branch masih diperlukan? Jawabannya terletak pada **proses**, bukan pada keadaan sistem.

## Branch untuk usulan, direktori untuk catatan tetap

Dalam alur *Trunk-Based Development*, branch `main` adalah *Actual Desired State* untuk seluruh klaster. Branch berumur pendek dipakai hanya untuk mengusulkan perubahan keadaan itu.

- **Branch adalah draf.** Pengembang membuat branch seperti `update-dev-images` untuk mengubah folder Dev. Branch itu dihapus setelah perubahan digabung.
- **Direktori adalah rekaman.** Setelah merge ke `main`, perubahan menetap secara permanen di `/overlays/dev`.

## Mengapa branch lingkungan menjadi anti-pola

Menyimpan branch `prod` dan `dev` berumur panjang di samping folder-folder lingkungan menciptakan *double bookkeeping*. Jika folder `/overlays/prod` diubah di branch `dev`, tim harus menebak versi mana yang diikuti klaster. Solusinya adalah satu branch panjang saja, yaitu `main`. Semua klaster memantau branch itu, tetapi masing-masing menunjuk ke jalur folder yang berbeda.

## Manfaat model hybrid

Memakai branch pendek untuk menyunting direktori lingkungan memberi tiga keuntungan:

- **CI/CD gating.** Pengujian dapat dipilih berdasarkan jalur yang berubah. PR yang hanya menyentuh `/overlays/dev` tidak perlu menjalankan smoke test produksi yang mahal.
- **Tinjauan rekan.** Insinyur senior meninjau diff folder sebelum perubahan masuk ke `main`.
- **Perubahan atomik.** Patch keamanan yang harus masuk ke `/dev`, `/test`, dan `/prod` sekaligus dapat disatukan dalam satu branch dan digabung sebagai satu unit kerja.

Dalam GitOps, branch adalah kendaraan sementara untuk perubahan, sedangkan direktori adalah rumah permanen konfigurasi. Pengontrol GitOps cukup memantau `main`.

## Checklist

- [ ] Saya membedakan peran branch sementara dan direktori permanen.
- [ ] Saya memahami risiko *double bookkeeping* jika branch lingkungan dan folder lingkungan dipakai bersamaan.
- [ ] Saya menyebutkan CI/CD gating, tinjauan rekan, dan perubahan atomik sebagai manfaat model ini.

Pelajaran terkait: [Promosi ke Test dan Produksi](/advanced-gitops/026-promosi-ke-test-dan-produksi), [Keamanan Git: Rantai Penjagaan](/advanced-gitops/029-keamanan-git-rantai-penjagaan).
