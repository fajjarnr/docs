# Menemukan File di Sistem

Sistem RHEL 9 memiliki ribuan file, dan administrator sering perlu menemukan file berdasarkan nama, lokasi, ukuran, pemilik, atau waktu perubahan. Pelajaran ini membahas `find` untuk pencarian langsung pada filesystem dan `locate` untuk pencarian cepat berbasis database, beserta batas dan cara memverifikasi hasilnya.

## Cara kerja find dan locate

`find` menelusuri direktori secara langsung, membaca setiap entri, lalu mencocokkannya dengan kriteria yang diberikan. Karena membaca filesystem nyata, hasilnya selalu mutakhir, tetapi pencarian dari `/` bisa lama. `locate` membaca database path yang diperbarui berkala sehingga hampir instan, tetapi file baru atau yang baru dihapus bisa belum tercermin.

Gunakan `locate` untuk menemukan nama file dengan cepat, lalu verifikasi dengan `ls` atau `find`. Gunakan `find` ketika kriteria melibatkan tipe, ukuran, izin, pemilik, atau waktu, atau ketika hasil harus akurat saat itu juga.

## Pencarian dasar dengan find

Bentuk dasar `find` adalah `find <path> <kriteria>`. Beberapa filter yang sering dipakai:

```bash
find /etc -name "*.conf"
find /etc -iname "sshd_config"
find /var/log -type f -name "*.log"
find /home -type d -name ".ssh"
```

`-name` peka huruf besar kecil, sedangkan `-iname` tidak peka. `-type f` membatasi ke file biasa dan `-type d` ke direktori. Selalu kutip pola nama agar shell tidak mengekspansinya sebelum `find` menerimanya.

Kriteria dapat digabung. `-mtime -7` berarti diubah dalam tujuh hari terakhir, `-size +100M` berarti lebih besar dari 100 MB, dan `-user <nama>` memfilter berdasarkan pemilik:

```bash
find /var/tmp -type f -name "*.log" -mtime -7
find / -xdev -type f -size +100M 2>/dev/null
```

`-xdev` mencegah `find` menyeberang ke filesystem lain, sehingga pencarian tetap pada disk yang dipilih. Pesan izin yang tidak relevan dapat dialihkan dengan `2>/dev/null`, tetapi jangan menyembunyikan error saat Anda memang perlu tahu direktori mana yang tidak terbaca.

## Batas kedalaman, permission, dan aksi

`-maxdepth` dan `-mindepth` membatasi kedalaman penelusuran dan harus ditulis sebelum test lain:

```bash
find /etc -maxdepth 1 -type f -name "*.conf"
find /etc -type f -perm /o=r -name "*shadow*" 2>/dev/null
```

Untuk menjalankan perintah pada hasil, gunakan `-exec` dengan `{}` sebagai placeholder. Penutup `+` lebih efisien daripada `\;` karena menggabungkan banyak argumen ke satu perintah:

```bash
find /var/tmp -type f -name "*.log" -exec wc -c {} +
find /etc -type f -name "*.conf" -exec grep -l "Listen" {} + 2>/dev/null
```

> [!WARNING]
> `-delete` dan `-exec rm {} +` menghapus file secara permanen. Jalankan dulu perintah yang sama tanpa aksi untuk meninjau daftar hasil, batasi path awalnya, dan jangan menargetkan `/`, `/etc`, atau direktori sistem lain tanpa alasan yang sangat jelas.

Pencarian sebagai user biasa akan melewati direktori tanpa izin baca. Jalankan dengan `sudo` hanya bila memang harus menjangkau seluruh sistem, dan batasi ke path yang relevan.

## Locate dan database-nya

`locate` disediakan paket `plocate` pada RHEL 9 dan mencari substring nama path dari database:

```bash
sudo dnf install plocate
sudo updatedb
locate sshd_config | head
locate -i hosts
```

Database diperbarui oleh timer berkala, biasanya `plocate-updatedb.timer`. Setelah membuat file baru, hasil `locate` bisa belum memuatnya sampai `updatedb` berjalan. Anda dapat menjalankan `sudo updatedb` secara manual; periksa status timer dengan `systemctl status plocate-updatedb.timer --no-pager` bila hasil terasa tertinggal.

`locate` hanya mencocokkan nama path, bukan isi file. Untuk mencari isi teks, gunakan `grep -r` pada direktori yang dibatasi atau kombinasi `find` dengan `grep`. Untuk menemukan perintah yang akan dijalankan shell, `command -v <perintah>` lebih tepat daripada `find`.

## Memilih alat yang tepat

- `locate <nama>` untuk dugaan cepat nama file di seluruh sistem.
- `find <path> -name <pola>` untuk hasil mutakhir di direktori tertentu.
- `find` dengan `-type`, `-size`, `-mtime`, `-user`, atau `-perm` untuk kriteria atribut.
- `rpm -ql <paket>` untuk file milik paket terpasang, bukan pencarian filesystem.
- `grep -r` untuk mencari teks di dalam file.

## Checklist

- [ ] Pola `find` dikutip dan path awalnya dibatasi.
- [ ] `-type`, `-size`, `-mtime`, dan `-maxdepth` dipakai sesuai kebutuhan.
- [ ] `-exec ... {} +` diuji tanpa aksi destruktif sebelum dijalankan.
- [ ] Hasil `locate` diverifikasi karena database bisa belum mutakhir.
- [ ] Pesan error izin hanya disembunyikan saat tidak diperlukan.

Pelajaran terkait: [Mengidentifikasi Filesystem dan Perangkat](/system-administration/104-mengidentifikasi-filesystem-dan-perangkat), [Mount dan Unmount Filesystem](/system-administration/106-mount-dan-unmount-filesystem), dan [Guided Exercise: Menemukan File](/system-administration/109-guided-exercise-menemukan-file).
