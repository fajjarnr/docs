# Tata direktori sementara dan user lfs

Sebelum mengompilasi toolchain, buku LFS menyiapkan kerangka direktori minimal di partisi target dan membuat user `lfs`. Tujuannya agar hasil build bab 5 dan 6 masuk ke lokasi sementara yang terkendali, dan agar kompilasi tidak dijalankan sebagai root.

## Kerangka direktori minimal

Bab 4.2 buku LFS membuat direktori yang dibutuhkan agar program hasil bab 5 dan 6 bisa dipasang di lokasi finalnya. Program-program itu nanti ditimpa versi final di bab 8.

Jalankan sebagai root dengan `$LFS` diset:

```bash
mkdir -pv "$LFS"/{etc,var} "$LFS"/usr/{bin,lib,sbin}

for i in bin lib sbin; do
  ln -sv usr/$i "$LFS/$i"
done

case $(uname -m) in
  x86_64) mkdir -pv "$LFS/lib64" ;;
esac

mkdir -pv "$LFS/tools"
```

Penjelasan tata letak:

- `$LFS/usr/bin`, `$LFS/usr/lib`, dan `$LFS/usr/sbin` adalah lokasi utama userland.
- `$LFS/bin`, `$LFS/lib`, dan `$LFS/sbin` adalah symlink ke direktori `usr` yang sesuai. LFS mengikuti skema penggabungan `/usr`.
- Pada x86_64, `$LFS/lib64` dibuat terpisah karena loader dinamis 64-bit berada di sana. Buku menegaskan **jangan** membuat `/usr/lib64`: LFS sengaja tidak memakainya dan keberadaannya bisa merusak toolchain.
- `$LFS/tools` menyimpan cross-toolchain sementara dari bab 5. Direktori ini akan dihapus di bab 7 setelah toolchain final siap.

Periksa hasilnya:

```bash
ls -la "$LFS"
ls -la "$LFS/usr"
```

## Menambahkan user `lfs`

Bab 4.3 membuat user non-root `lfs` untuk menjalankan bab 5 dan 6. Sebagai root:

```bash
groupadd lfs
useradd -s /bin/bash -g lfs -m -k /dev/null lfs
passwd lfs
```

Opsi `useradd` yang dipakai:

- `-s /bin/bash` menjadikan Bash shell default.
- `-g lfs` memasukkan user ke grup `lfs`.
- `-m` membuat home directory `/home/lfs`.
- `-k /dev/null` mencegah penyalinan file skeleton dari `/etc/skel`.
- Nama user adalah `lfs`.

`passwd lfs` opsional jika Anda selalu berpindah dari root dengan `su - lfs`. Password diperlukan jika ingin login langsung sebagai `lfs` atau berpindah dari user biasa.

## Memberi akses ke direktori target

User `lfs` harus memiliki direktori yang dipakai selama bab 5 dan 6:

```bash
chown -v lfs "$LFS"/{usr{,/*},var,etc,tools}
case $(uname -m) in
  x86_64) chown -v lfs "$LFS/lib64" ;;
esac
```

Perhatikan bahwa `$LFS/sources` tetap dimiliki root (atau user yang mengunduh) dengan izin tulis dan sticky bit. User `lfs` bisa membaca arsip dan mengekstraknya ke direktori kerja, tetapi tidak sembarang menghapus arsip milik orang lain.

Masuk ke shell `lfs` dengan login shell:

```bash
su - lfs
```

Tanda `-` penting. Tanpa itu, shell tidak memuat `.bash_profile` milik `lfs`, sehingga environment build tidak siap. Jika prompt tidak langsung muncul di beberapa host, mengetik `fg` biasanya mengembalikannya ke foreground.

## Memeriksa identitas dan izin

Di shell `lfs`, pastikan:

```bash
whoami
echo "$HOME"
ls -ld "$LFS/usr" "$LFS/tools"
```

`whoami` harus menghasilkan `lfs`. Jangan lanjut ke bab 5 bila Anda masih root.

Jika Anda keluar dan masuk kembali, atau mengganti terminal, ulangi `su - lfs`. Jangan menjalankan `su lfs` tanpa tanda hubung karena environment dapat tercampur dengan environment root.

## Ringkasan

Tata direktori minimal dan user `lfs` memisahkan wilayah kerja dari host. Symlink `bin`, `lib`, dan `sbin` ke `usr` mengikuti tata letak LFS, `/tools` menjadi rumah sementara cross-toolchain, dan user `lfs` memegang kepemilikan direktori kerja. Pastikan `/usr/lib64` tidak ada dan selalu masuk dengan `su - lfs`.

Daftar periksa singkat:

- [ ] `$LFS/usr/{bin,lib,sbin}` sudah dibuat dan `bin`, `lib`, `sbin` di root `$LFS` menunjuk ke `usr/...`.
- [ ] `$LFS/tools` ada dan dimiliki `lfs`.
- [ ] `/usr/lib64` tidak ada di dalam `$LFS`.
- [ ] User `lfs` ada dengan shell Bash dan grup `lfs`.
- [ ] Direktori `usr`, `var`, `etc`, `tools` (dan `lib64` pada x86_64) dimiliki `lfs`.
- [ ] Shell aktif adalah `lfs`, bukan root.
