# Mempengaruhi Penjadwalan Proses

Saat banyak proses bersaing memperebutkan CPU, kernel membagi waktu berdasarkan prioritas. Administrator dapat memengaruhi keputusan itu dengan `nice` dan `renice`, tanpa harus menghentikan proses penting. Pelajaran ini membahas arti nilai nice, cara mengatur prioritas proses baru dan yang sedang berjalan, serta risikonya.

## Nilai nice dan pengaruhnya

Nilai nice berada pada rentang `-20` sampai `19`. Semakin rendah nilainya, semakin tinggi prioritas CPU proses tersebut; nilai `0` adalah default. Menaikkan nilai nice berarti menurunkan prioritas, sedangkan menurunkan nilai nice berarti menaikkan prioritas.

User biasa hanya dapat menaikkan nilai nice, yaitu menurunkan prioritas, dan hanya untuk proses miliknya sendiri. Root dapat menurunkan nilai nice dan mengubah prioritas proses user lain. Efek nice terlihat saat CPU benar-benar diperebutkan; pada sistem yang CPU-nya menganggur, perubahan nilai nice tidak banyak berpengaruh.

## Menjalankan proses baru dengan nice

Letakkan `nice -n` di depan perintah untuk memulai proses dengan prioritas tertentu:

```bash
nice -n 10 tar -czf /tmp/data-backup.tar.gz /srv/data &
pid=$!
ps -o pid,ni,pri,comm -p "$pid"
```

Contoh output (nilai dapat berbeda):

```text
$ ps -o pid,ni,pri,comm -p 4821
    PID  NI PRI COMMAND
   4821  10  29 tar
```

Nilai `NI` adalah nice value, sedangkan `PRI` adalah prioritas yang dihitung kernel. Contoh di atas memberi `tar` prioritas lebih rendah agar pekerjaan arsip tidak merebut CPU dari layanan interaktif.

## Mengubah proses yang berjalan dengan renice

`renice` mengubah nilai nice proses yang sudah berjalan:

```bash
sudo renice -n 15 -p 4821
ps -o pid,ni,pri,comm -p 4821
```

Contoh output (nilai dapat berbeda):

```text
4821 (process ID) old priority 10, new priority 15
    PID  NI PRI COMMAND
   4821  15  34 tar
```

Untuk menurunkan prioritas seluruh proses milik user `backup`:

```bash
sudo renice -n 10 -u backup
```

Gunakan `-p` untuk PID, `-u` untuk user, dan `-g` untuk process group. Menurunkan nilai nice, misalnya `renice -n -5 -p 4821`, membutuhkan hak root:

```bash
sudo renice -n -5 -p 4821
sudo renice -n 10 -p 4821
```

Contoh kedua menurunkan kembali prioritas setelah pengujian. User pemilik proses juga dapat menaikkan nilai nice prosesnya sendiri.

## Memeriksa prioritas dan risiko

Gunakan `ps` atau `top` untuk memeriksa kolom `NI` dan `PRI`. `top` juga menampilkan pemakaian CPU tiap proses. Jangan mengubah prioritas proses database atau layanan produksi tanpa alasan dan pengukuran.

> [!WARNING]
> Memberi nilai nice negatif membuat proses lebih agresif mendapat CPU. Pada sistem yang sibuk, proses prioritas tinggi dapat membuat proses lain kekurangan CPU. Uji di lab, batasi waktunya, dan kembalikan nilai nice setelah selesai.

Nice hanya mengatur pembagian CPU. Jika proses menunggu disk atau jaringan, mengubah nice tidak menyelesaikan bottleneck tersebut. Perbaiki aplikasi yang boros, kurangi beban, atau tambah sumber daya bila diperlukan.

## Checklist

- [ ] Nilai nice dan user pemilik proses dipahami sebelum `renice`.
- [ ] `nice -n` dipakai untuk memulai pekerjaan latar belakang dengan prioritas lebih rendah.
- [ ] `renice -n -p` dipakai untuk proses yang sedang berjalan dan diverifikasi dengan `ps`.
- [ ] Nilai nice negatif hanya diberikan dengan hak root dan alasan yang terukur.
- [ ] Prioritas dikembalikan setelah pengujian selesai.

Pelajaran terkait: [Menyesuaikan Profil Tuning](/system-administration/163-menyesuaikan-profil-tuning), [Guided Exercise: Penjadwalan Proses](/system-administration/166-guided-exercise-penjadwalan-proses), dan [Menghentikan Proses](/system-administration/062-menghentikan-proses).
