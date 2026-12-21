# Ringkasan

Bab ini membingkai Linux sebagai kernel yang bekerja bersama program userspace, lalu menunjukkan bagaimana RHEL 9 merangkai lapisan sistem: kernel, `systemd`, RPM, DNF, serta repositori BaseOS dan AppStream. Anda berlatih memeriksa identitas mesin lewat `cat /etc/os-release`, `uname -r`, `rpm -E '%{rhel}'`, dan `hostnamectl status`, sekaligus memahami langganan dan Simple Content Access.

Perlu diingat pula bahwa perangkat lunak open source menyertakan kode sumber yang boleh dipakai, dipelajari, diubah, dan dibagikan. Distribusi Linux merakit kernel bersama pustaka dan program menjadi sistem yang bisa dipasang. Red Hat berkontribusi ke proyek open source, mensponsori serta mengintegrasikan perangkat lunak ke distribusi komunitas, lalu menstabilisasikannya menjadi produk enterprise yang didukung. Untuk belajar, Developer Subscription gratis memberi akses ke sumber daya dan langganan RHEL.

## Checklist

- [ ] Saya dapat menjelaskan perbedaan kernel, userspace, dan distribusi Linux.
- [ ] Saya menyebut komponen inti RHEL 9 serta pembagian repositori BaseOS dan AppStream.
- [ ] Saya dapat memeriksa versi dan kernel dengan perintah yang tepat.
- [ ] Saya memahami arti `Overall Status: Disabled` pada langganan SCA.
- [ ] Saya tahu bahwa open source mengizinkan kode dipakai, dipelajari, diubah, dan dibagikan.
- [ ] Saya siap masuk ke command line dan menguji pemahaman lewat kuis.

Pelajaran terkait: [Apa Itu Linux?](/system-administration/003-apa-itu-linux), [Mengakses Command Line](/system-administration/006-mengakses-command-line), dan [Mengakses Command Line dari Desktop](/system-administration/008-mengakses-command-line-dari-desktop).
