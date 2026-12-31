# Git sebagai Mesin GitOps: Deklaratif, Immutable, Auditabel

Git memegang tiga peran yang membuat otomatisasi Kubernetes bisa dipercaya: menyimpan keadaan yang diinginkan secara deklaratif, menjadikan setiap versi tidak dapat diubah diam-diam, dan menyediakan jejak audit atas setiap perubahan.

## Deklaratif: "apa", bukan "bagaimana"

Operasi tradisional bersifat imperatif. Operator memberi urutan perintah, misalnya memperbarui image, menskalakan ke tiga replika, lalu me-restart layanan. Jika langkah kedua gagal, sistem ditinggalkan dalam keadaan yang tidak konsisten.

Dalam GitOps, Git menyimpan deskripsi deklaratif sistem. Sebuah berkas YAML menyatakan bahwa aplikasi harus memiliki tiga replika versi 2.0. Pengembang melakukan commit ke Git, bukan menjalankan perintah langsung ke klaster. Pengontrol GitOps seperti Argo CD membandingkan *Desired State* di Git dengan *Actual State* di Kubernetes lalu menyelaraskannya.

## Immutable: mencegah configuration drift

Setiap commit di Git memperoleh hash SHA-1 yang dihitung dari isinya. Perubahan satu karakter saja pada berkas konfigurasi menghasilkan hash yang benar-benar berbeda. Karena itu lingkungan berjalan tidak di-"patch" secara manual. Perubahan selalu dibuat sebagai commit baru yang tidak mengubah riwayat lama.

Riwayat yang tetap ini memungkinkan pengontrol menyelaraskan klaster kembali ke commit tertentu kapan saja. Praktik itu menghilangkan *snowflake servers*, yaitu mesin yang sudah dimodifikasi manual berulang kali sampai tidak ada yang tahu konfigurasi aslinya.

## Auditabel: jejak siapa, apa, dan kapan

Setiap perubahan di Git adalah satu transaksi yang terikat pada Commit ID, penulis, dan waktu. Untuk lingkungan dengan persyaratan ketat, commit dapat ditandatangani secara kriptografis dengan GPG atau SSH sehingga identitas penulis dapat diverifikasi dan perubahan bayangan dapat dicegah.

Auditability juga dipakai untuk pemulihan. Karena seluruh keadaan sebelumnya tersimpan sebagai commit yang tidak berubah, kesalahan produksi dapat dibatalkan dengan `git revert`.

Git mengubah infrastruktur menjadi data berversi. Dengan beralih dari perintah imperatif ke commit deklaratif, keadaan klaster menjadi dapat direproduksi, dipulihkan, dan didokumentasikan secara transparan.

## Checklist

- [ ] Saya dapat membedakan konfigurasi deklaratif dan rangkaian perintah imperatif.
- [ ] Saya memahami mengapa perubahan satu karakter mengubah hash commit.
- [ ] Saya menyebutkan peran Commit ID, penulis, waktu, dan penandatanganan dalam audit.

Pelajaran terkait: [Referensi: Pilar GitOps](/advanced-gitops/020-referensi-pilar-gitops), [Keamanan Git: Rantai Penjagaan](/advanced-gitops/029-keamanan-git-rantai-penjagaan).
