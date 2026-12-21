# Menemukan File di Sistem

RHEL 9 membawa ribuan berkas, dan administrator perlu menemukannya berdasarkan nama, lokasi, ukuran, pemilik, izin, atau waktu perubahan. Ada dua pendekatan yang saling melengkapi: `locate` yang membaca indeks yang sudah disiapkan, dan `find` yang menelusuri filesystem secara langsung. Pelajaran ini membandingkan keduanya dan merinci kriteria yang bisa dipakai.

## Indeks atau penelusuran langsung

`locate` mencari nama atau path dari database yang dibuat sebelumnya, sehingga hasilnya hampir instan. Database itu tidak mutakhir secara real time; pembaruan berjalan harian dan `root` dapat memaksanya dengan `updatedb`. File yang dibuat setelah pembaruan terakhir belum tentu muncul. `locate` juga membatasi hasil untuk pengguna biasa: sebuah nama baru ditampilkan hanya jika pengguna punya izin telusur pada direktori induknya.

`find` membaca hierarki filesystem saat perintah dijalankan. Ia lebih lambat tetapi lebih akurat, dan bisa menyaring berdasarkan kriteria selain nama. `find` berjalan dengan akun yang menjalankannya, sehingga direktori tanpa izin baca dan eksekusi tidak dapat diperiksa. Gunakan `locate` untuk dugaan awal, lalu verifikasi dengan `ls` atau `find` bila hasilnya menentukan tindakan.

## Pencarian nama dengan locate

```bash
sudo dnf install plocate
sudo updatedb
locate passwd
locate -i networkmanager.conf
locate -n 5 passwd
```

Database ini dikenal sebagai database `mlocate`; pembaruannya berjalan harian dan `root` dapat memaksanya dengan `updatedb`. File yang dibuat setelah pembaruan terakhir belum tentu muncul. `locate` juga membatasi hasil untuk pengguna biasa: sebuah nama ditampilkan hanya jika pengguna punya izin telusur pada direktori induknya.

Pola yang diberikan `locate` mencocokkan substring, bukan seluruh nama. Opsi `-i` membuat pencarian tidak peka huruf besar kecil, sedangkan `-n` membatasi jumlah baris yang dicetak. Karena hanya nama path yang dicari, `locate` tidak bisa membaca isi berkas. Untuk itu pakai `grep -r` pada direktori yang dibatasi.

> [!TIP]
> `locate` memang cepat, tetapi jangan dipakai sebagai satu-satunya bukti sebelum menghapus atau mengubah berkas. Periksa keberadaannya dengan `ls` atau temukan lagi dengan `find`.

## Dasar pencarian find

Bentuk umumnya adalah `find <direktori> <kriteria>`. Direktori pertama adalah titik awal; jika dihilangkan, penelusuran dimulai dari direktori kerja saat ini. Perlu diingat bahwa opsi panjang `find` memakai satu tanda hubung, bukan dua seperti kebanyakan perintah Linux lain.

```bash
find / -name sshd_config
find / -name '*.txt'
find /etc -name '*pass*'
find / -iname '*messages*'
```

`-name` mencocokkan nama persis, sedangkan `-iname` mengabaikan huruf besar kecil. Tanda bintang dan tanda tanya adalah wildcard, jadi pola harus dikutip agar shell tidak mengembangkannya lebih dulu. Kutipan juga mencegah pola seperti `*.conf` berubah menjadi daftar argumen sebelum `find` menerimanya.

## Pemilik dan izin

`-user` dan `-group` menerima nama maupun ID numerik. Untuk ID numerik tersedia pula `-uid` dan `-gid`. Kedua kriteria boleh digabung untuk mencari kombinasi tertentu:

```bash
find /home/developer -user developer
find /home/developer -group developer
find /home/developer -uid 1000
find /var -user root -group mail
```

`-perm` memakai nilai oktal dengan `4`, `2`, dan `1` untuk baca, tulis, dan eksekusi. Tanda di depan nilai menentukan cara mencocokkan:

- `-perm 764` cocok jika izinnya tepat `rwxrw-r--`.
- `-perm -324` berarti ketiga bagian harus memenuhi semua bit yang disebut: pengguna minimal `wx`, grup minimal `w`, lainnya minimal `r`.
- `-perm /442` berarti cukup salah satu dari pengguna, grup, atau lainnya yang memenuhi bit yang disebut.
- Nilai `0` berlaku sebagai wildcard saat memakai `/` atau `-`, sehingga `-perm -004` mencari berkas yang dapat dibaca oleh pengguna lain.

Bentuk simbolik juga diterima dan sepadan dengan bentuk oktal:

```bash
find /home -perm u=rwx,g=rw,o=r
find /home -perm -u=wx,g=w,o=r
find /home -perm /u=r,g=r,o=w
find /home -perm 764 -ls
```

Opsi `-ls` mencetak izin, pemilik, ukuran, dan waktu berkas bersama path-nya. Itu sangat membantu saat menyelidiki hasil pencarian izin.

## Ukuran berkas

Unit ukuran `find` adalah `k` untuk kilobyte dengan huruf kecil, `M` untuk megabyte, dan `G` untuk gigabyte dengan huruf besar. Tanda `+` berarti lebih besar, tanda `-` berarti lebih kecil, dan tanpa tanda berarti sesuai nilai:

```bash
find /usr/bin -size +50k
find / -size +10G
find -size -10k
find / -type f -size 100c
```

Ada jebakan kecil: `-size` membulatkan ukuran ke satuan yang dipakai. `find -size 1M` juga menampilkan berkas yang lebih kecil dari 1 MB karena berkas itu dibulatkan menjadi 1 MB. Jika Anda membutuhkan ukuran tepat dalam byte, pakai satuan `c`.

## Waktu perubahan

`-mmin` menghitung menit sejak isi berkas terakhir berubah, sedangkan `-mtime` memakai hari. Tanda `+` berarti lebih dari nilai itu dan tanda `-` berarti kurang dari nilai itu:

```bash
find / -mmin 120
find / -mmin +200
find /home/student -mmin -120
find /var/tmp -type f -mtime -7
```

Waktu ditandai dibulatkan ke bawah dan nilai pecahan didukung. Perlu dibedakan dengan kriteria ukuran: pada `-mtime -7`, tanda minus berarti "kurang dari tujuh hari", bukan "tujuh hari yang lalu".

## Jenis berkas, hard link, dan batas penelusuran

```bash
find /etc -type d
find / -type l
find /dev -type b
find / -type f -links +1
```

Flag yang sering dipakai adalah `f` untuk berkas biasa, `d` untuk direktori, `l` untuk symlink, dan `b` untuk perangkat blok. `-links` menyaring jumlah hard link; bentuk `+1` berarti lebih dari satu tautan.

`-maxdepth` dan `-mindepth` membatasi kedalaman penelusuran dan harus ditulis sebelum kriteria lain. `-xdev` mencegah penelusuran menyeberang ke filesystem lain, misalnya ketika mencari dari `/` tetapi ingin tetap berada di root filesystem:

```bash
find /etc -maxdepth 1 -type f -name '*.conf'
find / -xdev -type f -size +100M 2>/dev/null
```

Pesan izin yang tidak relevan boleh dialihkan dengan `2>/dev/null`, tetapi jangan menyembunyikannya saat Anda justru ingin tahu direktori mana yang gagal dibaca.

## Menjalankan aksi pada hasil

`-exec` menjalankan perintah untuk setiap hasil. Penutup `{} +` mengumpulkan banyak hasil menjadi satu pemanggilan perintah dan lebih efisien daripada `\;` yang memanggil perintah satu per satu:

```bash
find /var/tmp -type f -name '*.log' -exec wc -c {} +
find /etc -type f -name '*.conf' -exec grep -l 'Listen' {} + 2>/dev/null
```

> [!WARNING]
> `-delete` dan `-exec rm {} +` menghapus berkas secara permanen. Jalankan dulu perintah yang sama tanpa aksi untuk meninjau daftar hasil, batasi direktori awalnya, dan jangan menargetkan `/`, `/etc`, atau direktori sistem lain tanpa alasan yang jelas.

## Memilih alat yang tepat

- `locate <nama>` untuk dugaan cepat nama berkas di seluruh sistem.
- `find <path> -name <pola>` untuk hasil mutakhir di direktori tertentu.
- `find` dengan `-perm`, `-user`, `-group`, `-size`, `-mmin`, atau `-type` untuk kriteria atribut.
- `rpm -ql <paket>` untuk berkas milik paket terpasang, bukan penelusuran filesystem.
- `grep -r` untuk teks di dalam berkas dan `command -v <perintah>` untuk lokasi perintah yang akan dijalankan shell.

Rujukan lanjutan: halaman manual `locate(1)`, `updatedb(8)`, dan `find(1)`.

## Checklist

- [ ] Pola `find` dikutip dan direktori awalnya dibatasi.
- [ ] Perbedaan `-perm`, `-perm -...`, dan `-perm /...` dipahami.
- [ ] `-size`, `-mmin`, `-type`, dan `-maxdepth` dipakai sesuai kriteria.
- [ ] `-exec ... {} +` diuji tanpa aksi destruktif sebelum dijalankan.
- [ ] Hasil `locate` diverifikasi karena database bisa belum mutakhir.
- [ ] Pesan error izin hanya disembunyikan saat tidak diperlukan.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), dan [Guided Exercise: Menemukan File](/system-administration/109-guided-exercise-menemukan-file).
