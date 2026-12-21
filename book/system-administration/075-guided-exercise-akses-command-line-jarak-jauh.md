# Guided Exercise: Akses Command Line Jarak Jauh

Latihan ini membawa Anda dari `workstation` ke `servera`, lalu dari `servera` ke `serverb` dengan dua user berbeda. Anda melihat siklus lengkap sebuah host key: diterima pada koneksi pertama, disimpan, dipakai tanpa pertanyaan, dihapus, lalu diterima lagi. Di akhir, Anda menjalankan perintah jarak jauh dan menyalin file. Konfigurasi `sshd` tidak diubah.

## Tujuan dan persiapan

Setelah latihan, Anda dapat menerima host key dengan benar, menjelaskan isi `known_hosts`, membaca sesi jarak jauh dengan `w --from`, dan menjalankan perintah tanpa shell interaktif.

```bash
ssh student@servera
```

Koneksi pertama memakai nama user `student` di `servera`. Semua langkah berikut dijalankan dari shell `servera` kecuali dinyatakan lain.

## Langkah 1: Koneksi pertama ke serverb

Jalankan `ssh student@serverb`. Karena kunci host `serverb` belum dikenal, klien menampilkan fingerprint dan meminta keputusan:

```text
The authenticity of host 'serverb (172.25.250.11)' can't be established.
ED25519 key fingerprint is SHA256:h/hEJa/anxp6AP7BmB5azIPVbPNqieh0oKi4KWOTK80.
This key is not known by any other names
Are you sure you want to continue connecting (yes/no/[fingerprint])? yes
Warning: Permanently added 'serverb' (ED25519) to the list of known hosts.
student@serverb's password:
```

Saat diminta kata sandi akun `student` di `serverb`, ketik `student`. Kunci hostnya dicatat oleh `ssh` di `/home/student/.ssh/known_hosts` milik `servera`; berkas yang belum ada akan dibuat bersama entri barunya. Jika kunci host yang dikirim berbeda dari yang tersimpan, koneksi berikutnya ditolak.

## Langkah 2: Membaca sesi dengan w

Periksa siapa yang sedang masuk ke `serverb`:

```bash
w --from
```

```text
 03:39:04 up 16 min,  1 user,  load average: 0.00, 0.00, 0.00
USER     TTY      FROM             LOGIN@   IDLE    JCPU   PCPU WHAT
student  pts/0    172.25.250.10    20:40    1.00s  0.01s  0.00s w --from
```

Kolom `FROM` menunjukkan alamat `172.25.250.10`, yaitu `servera` di jaringan lab. `pts/0` berarti sesi memakai pseudo-terminal. Keluar dari `serverb` dengan `exit`.

## Langkah 3: Login sebagai root

Kini coba user lain:

```bash
ssh root@serverb
```

Kali ini tidak ada permintaan penerimaan host key karena kunci sudah tercatat. Gunakan kata sandi `redhat` untuk akun `root`. Periksa lagi sesinya:

```text
USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT
root     pts/0    172.25.250.10    20:44    1.00s  0.02s  0.00s w --from
```

Bila identitas `serverb` berubah kelak, OpenSSH akan menantang kunci baru alih-alih diam-diam menerimanya. Keluar dari sesi `root`.

## Langkah 4: Menghapus dan memulihkan known_hosts

Hapus berkas `known_hosts` di `servera`:

```bash
rm /home/student/.ssh/known_hosts
```

Perubahan kunci host tidak selalu menandakan masalah: mesin bisa diganti usai kerusakan perangkat keras atau dipasang ulang. Yang sebaiknya dihapus biasanya hanya entri host yang bersangkutan, tetapi berkas `known_hosts` di latihan ini isinya cuma satu entri, jadi menghapus berkasnya sekalian tidak apa-apa.

Sambung lagi ke `serverb` sebagai `student`:

```bash
ssh student@serverb
```

Prompt penerimaan kunci muncul kembali karena klien tidak menemukan catatan host itu. Terima kunci, masukkan kata sandi, lalu keluar. Periksa bahwa berkas baru terbentuk:

```bash
ls -l /home/student/.ssh/known_hosts
cat /home/student/.ssh/known_hosts
```

```text
-rw-------. 1 student student 819 Mar 24 03:47 /home/student/.ssh/known_hosts
serverb ecdsa-sha2-nistp256 AAAAB3NzaC1yc2EAAAADAQ...
```

Entri memuat nama host, algoritma kunci, lalu isi kunci.

## Langkah 5: Perintah jarak jauh tanpa shell

Jalankan `hostname` langsung di `serverb`:

```bash
ssh student@serverb hostname
```

```text
serverb.lab.example.com
```

Perintah dijalankan oleh shell di `serverb`, sedangkan hasilnya tampil di terminal `servera`. Kembali ke `workstation` dengan `exit`.

## Langkah 6: Verifikasi fingerprint dari sisi server

Sebelum menerima host key pada koneksi pertama, Anda bisa membandingkan fingerprint langsung di server lewat konsol atau sesi kedua:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

Nilai `SHA256:...` yang muncul harus sama dengan yang ditampilkan klien. Gunakan jalur komunikasi lain bila Anda tidak bisa mempercayai koneksi yang sedang dibangun.

## Langkah 7: Alias dan penyalinan file

Dari `workstation`, tambahkan alias untuk `servera` dan perketat izinnya:

```ssh-config
Host servera
    HostName 192.0.2.10
    User budi
```

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
printf '%s\n' 'Host servera' '    HostName 192.0.2.10' '    User budi' >> ~/.ssh/config
chmod 600 ~/.ssh/config
ssh -G servera | grep -E '^(hostname|user)'
```

Uji alias dengan `ssh servera hostname`, lalu salin file uji bolak-balik:

```bash
echo "uji ssh $(date -Is)" > ~/ssh-lab.txt
scp ~/ssh-lab.txt servera:/home/budi/
ssh servera cat /home/budi/ssh-lab.txt
scp servera:/home/budi/ssh-lab.txt ~/ssh-lab-kembali.txt
```

Isi kedua file harus sama.

## Kriteria verifikasi

- Host key `serverb` diterima, tersimpan di `known_hosts`, dan tidak diminta lagi pada koneksi berikutnya.
- `w --from` menampilkan koneksi `student` dan `root` dari alamat `servera`.
- Setelah `known_hosts` dihapus, klien meminta penerimaan kunci lagi dan berkas baru terbentuk.
- `ssh student@serverb hostname` menampilkan hostname tanpa membuka shell interaktif.
- `ssh -G servera` menunjukkan HostName dan User yang benar, dan file uji berhasil disalin dua arah.

## Pembersihan dan pemulihan

Hapus alias dan file uji. Perintah `sed` berikut hanya aman karena blok `Host servera` ditambahkan di akhir berkas; bila ada blok lain setelahnya, hapus manual dengan editor:

```bash
sed -i '/^Host servera$/,$d' ~/.ssh/config
rm -f ~/ssh-lab.txt ~/ssh-lab-kembali.txt
ssh servera rm -f /home/budi/ssh-lab.txt
```

Gunakan `ssh-keygen -R 192.0.2.10` untuk menghapus satu entri host, tetapi jangan lakukan itu bila host masih dipakai. Bila muncul peringatan `REMOTE HOST IDENTIFICATION HAS CHANGED`, verifikasi dulu penyebabnya sebelum menghapus entri.

Keluar dari `servera` kembali ke `workstation`. Tidak ada sumber daya lain yang perlu dipulihkan.

Pelajaran terkait: [Mengakses Command Line Jarak Jauh dengan SSH](/system-administration/074-mengakses-command-line-jarak-jauh-dengan-ssh) dan [Mengonfigurasi Autentikasi SSH Berbasis Key](/system-administration/076-mengonfigurasi-autentikasi-ssh-berbasis-key).
