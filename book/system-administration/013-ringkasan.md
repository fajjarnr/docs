# Ringkasan

Bab ini melatih akses command line lewat konsol teks, SSH, dan terminal GNOME. Anda membaca prompt, memeriksa identitas dengan `whoami`, `hostname`, dan `pwd`, memakai `sudo`, berpindah tty, serta menjalankan perintah Bash dengan opsi, kutipan, variabel, completion, riwayat, operator `&&` dan `||`, pipa, redirection, dan kode keluar `$?`.

Bash adalah penerjemah perintah yang meminta user secara interaktif mengetik instruksi, dan banyak perintah menyediakan `--help` untuk menampilkan ringkasan penggunaan. GNOME memakai workspaces untuk mengelompokkan jendela aplikasi, sedangkan tombol Activities di pojok kiri atas bilah atas membuka mode overview untuk mengatur jendela dan meluncurkan aplikasi. Antarmuka grafis berguna untuk banyak tugas administratif, tetapi bisa dimatikan pada server agar sumber dayanya dipakai aplikasi.

Untuk membaca file, `file` memindai awal file dan melaporkan jenisnya, sementara `head` dan `tail` menampilkan awal serta akhir file. Tab completion melengkapi nama file saat dipakai sebagai argumen. Beberapa perintah bisa ditulis dalam satu baris dengan titik koma `;`, dan satu perintah panjang bisa dibagi ke beberapa baris dengan backslash `\`.

## Checklist

- [ ] Saya dapat login lewat konsol, desktop, dan SSH lalu keluar dengan `exit`.
- [ ] Saya dapat memeriksa jenis sesi dengan `echo "$XDG_SESSION_TYPE"` dan `tty`.
- [ ] Saya memakai `sudo` untuk tugas administratif dan tidak menulis `sudo cmd >`.
- [ ] Saya dapat membaca `$?` dan memakai operator, pipa, serta redirection dengan benar.
- [ ] Saya dapat memakai `file`, `head`, `tail`, tab completion, `;`, dan `\`.
- [ ] Saya dapat membuat laporan lab berbasis output perintah.

Pelajaran terkait: [Mengakses Command Line](/system-administration/006-mengakses-command-line), [Mengakses Command Line dari Desktop](/system-administration/008-mengakses-command-line-dari-desktop), dan [Menjalankan Perintah dengan Shell Bash](/system-administration/010-menjalankan-perintah-dengan-shell-bash).
