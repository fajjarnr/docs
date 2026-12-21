# Pengenalan Container

Container sering disebut sebagai VM yang lebih ringan, tetapi kesamaannya hanya di permukaan. Container adalah proses yang dikemas bersama pustaka yang dibutuhkannya, berjalan terisolasi di atas kernel host. Di RHEL 9 alat utamanya adalah Podman, yang bekerja tanpa daemon dan mendukung mode rootless.

## Apa yang sebenarnya terjadi di dalam container

Sebuah container memuat pustaka khusus aplikasi sehingga tidak bergantung pada pustaka sistem operasi host. Fungsi yang tidak spesifik untuk aplikasi tetap disediakan oleh sistem operasi dan kernel. Hasilnya, container tetap kecil dan dapat dinyalakan serta dihentikan dengan cepat.

Perbedaan antara sistem operasi tradisional dan container terlihat pada cara aplikasi memakai pustaka:

```mermaid
flowchart LR
  subgraph Tradisional["Sistem operasi tradisional"]
    TA["Aplikasi A"] --> TL["Pustaka sistem host"]
    TB["Aplikasi B"] --> TL
    TL --> TOS["Host OS"]
  end
  subgraph Kontainer["Container"]
    CA["Aplikasi A + pustaka"] --> CK["Container A"]
    CB["Aplikasi B + pustaka"] --> CK2["Container B"]
    CK --> COS["Host OS"]
    CK2 --> COS
  end
  TOS --> HW1["Perangkat keras"]
  COS --> HW2["Perangkat keras"]
```

Mesin container menyatukan lapisan image menjadi sebuah union filesystem. Lapisan image bersifat immutable, sehingga mesin menambahkan satu lapisan writable untuk perubahan saat runtime. Secara default container bersifat ephemeral: ketika container dihapus, lapisan writable ikut hilang.

Isolasi memakai beberapa fitur kernel Linux:

- namespace memisahkan proses di dalam container dari proses lain dan dari host.
- control groups (cgroups) mengatur sumber daya seperti alokasi waktu CPU dan memori.
- SELinux dan secure computing mode (seccomp) menegakkan batas keamanan serta membatasi fitur yang tersedia.

Lingkungan di dalam container selalu berbasis Linux, apa pun sistem operasi hostnya. Pada host non-Linux, fitur-fitur khusus Linux tersebut divirtualisasi oleh implementasi mesin container.

Teknologi ini berakar pada utilitas `chroot` untuk mengisolasi lingkungan, lalu berkembang menjadi Open Container Initiative (OCI), organisasi yang menetapkan standar pembuatan dan penjalankan container. Kebanyakan mesin container mengikuti spesifikasi OCI, jadi pengembang dapat yakin hasil build-nya dapat dijalankan sebagai container OCI di mana saja.

## Image dan instance

Dua ide yang mirip tetapi berbeda perlu dibedakan:

- **Image container** memuat data yang praktis immutable dan mendefinisikan aplikasi beserta pustakanya.
- **Instance container** adalah versi image yang dapat dijalankan, lengkap dengan rujukan ke jaringan, disk, dan keperluan runtime lainnya.

Satu image dapat dipakai berkali-kali untuk menciptakan banyak instance, bahkan di beberapa host sekaligus. Aplikasi di dalamnya tetap terlepas dari lingkungan host. Analogi yang sering dipakai: instance berhubungan dengan image seperti objek berhubungan dengan class dalam pemrograman berorientasi objek. Secara resmi, spesifikasi OCI `image-spec` mengatur image, sedangkan `runtime-spec` mengatur instance.

## Container dan virtual machine

Keduanya menempatkan aplikasi dalam lingkungan mandiri dengan jaringan virtual, tetapi container memiliki jejak yang lebih kecil dan mulai serta berhenti lebih cepat. VM biasanya diukur dalam gigabyte untuk memori dan disk, sedangkan container dalam megabyte. VM tetap lebih tepat bila aplikasi memerlukan lingkungan komputasi lengkap, perangkat keras khusus, sistem operasi non-Linux, atau kernel yang berbeda dari host.

Perbandingan ringkasnya:

| Aspek | Virtual machine | Container |
| --- | --- | --- |
| Fungsi tingkat mesin | Hypervisor | Mesin container |
| Pengelolaan | Antarmuka manajemen VM | Mesin container atau orkestrasi |
| Tingkat virtualisasi | Lingkungan tervirtualisasi penuh | Hanya bagian yang relevan |
| Ukuran | Diukur dalam gigabyte | Diukur dalam megabyte |
| Portabilitas | Umumnya hanya pada hypervisor yang sama | Mesin apa pun yang sesuai OCI |

Hypervisor untuk VM antara lain KVM, Xen, VMware, dan Hyper-V. Padanan hypervisor di dunia container adalah mesin container seperti Podman. Hypervisor dapat dikelola dengan perangkat tambahan, baik yang disertakan maupun terpisah seperti Virtual Machine Manager untuk KVM. Container dapat dikelola langsung lewat mesinnya atau dengan orkestrasi seperti Red Hat OpenShift Container Platform (RHOCP) dan Kubernetes untuk skala besar. RHOCP mengelola container dan VM dari satu antarmuka.

VM biasanya tidak mudah dipindahkan antarhypervisor. Sebaliknya, container yang mengikuti spesifikasi OCI tidak terikat pada mesin tertentu, sehingga banyak mesin dapat saling menggantikan.

Pada skala besar, container memberi keuntungan performa dan penggunaan sumber daya karena jauh lebih hemat. Pola yang umum adalah menjalankan container di dalam VM agar memanfaatkan kekuatan kedua teknologi.

## Nilai bagi pengembangan dan operasi

Container memudahkan pengujian dan deployment. Pengembang menulis perangkat lunak dan mengujinya secara lokal, lalu menerapkannya ke server cloud atau kluster khusus dengan sedikit atau tanpa perubahan. Alur ini sangat berguna untuk microservice, container kecil dan ephemeral yang dinyalakan serta dimatikan sesuai kebutuhan. Pipeline Continuous Integration/Continuous Development (CI/CD) juga dapat memakai container untuk mengirimnya ke berbagai lingkungan, dan RHOCP menyediakan integrasi untuk alur seperti ini.

Image menjadi sasaran yang stabil. Aplikasi sering memerlukan versi pustaka tertentu, yang dapat menimbulkan masalah dependensi atau syarat sistem operasi tertentu. Karena pustaka disertakan di dalam image, tidak ada variasi antara lingkungan uji dan produksi. Image dengan Python versi tertentu, misalnya, memakai versi itu di setiap lingkungan.

Aplikasi multicontainer tersebar di beberapa container. Container dari image yang sama dapat dipakai sebagai replika high availability (HA), atau beberapa image berbeda dapat dirangkai. Contohnya, container basis data berjalan terpisah dari container web API. Fasilitas seperti Podman Pods dan spesifikasi `compose-spec` membantu mengelola pilihan multicontainer tersebut.

## Image, registry, dan Podman

Image disimpan dan dibagikan lewat registry, misalnya `registry.redhat.io`, `registry.access.redhat.com`, `docker.io`, atau `quay.io`. Nama lengkap image memuat registry, namespace, nama image, dan tag atau digest:

```text
registry.access.redhat.com/ubi9/ubi-minimal:latest
docker.io/library/nginx:stable
```

Jika registry tidak ditulis, Podman mencari short name sesuai daftar di `/etc/containers/registries.conf`. Di lingkungan produksi, tulis nama lengkap agar image yang dipakai pasti dan tidak bergantung pada urutan pencarian.

Podman menjalankan container sebagai proses biasa tanpa daemon pusat. Daemon adalah proses yang selalu berjalan dan menerima permintaan; pada beberapa alat lain, daemon menjadi titik gagal tunggal dan berpotensi memerlukan hak elevated. Podman berbicara langsung dengan container, image, dan registry. Selain CLI, Podman menyediakan RESTful API dan aplikasi desktop Podman Desktop. Mode rootless memungkinkan user biasa menjalankan container tanpa hak root di host:

```bash
podman --version
podman info --format '{{.Host.Security.Rootless}}'
podman info --format '{{.Store.GraphRoot}}'
podman images
```

```text
$ podman --version
podman version 4.9.4-rhel
$ podman info --format '{{.Host.Security.Rootless}}'
true
$ podman info --format '{{.Store.GraphRoot}}'
/home/andi/.local/share/containers/storage
```

Mode rootful (`sudo podman`) menyimpan image dan container di `/var/lib/containers/storage`, terpisah dari penyimpanan rootless. Image yang ditarik sebagai user biasa tidak terlihat oleh root, dan sebaliknya.

> [!NOTE]
> Podman membutuhkan rentang UID/GID di `/etc/subuid` dan `/etc/subgid` untuk rootless. Pada RHEL 9, user yang dibuat lewat `useradd` atau installer biasanya sudah mendapat rentang ini.

Pola umum di RHEL 9 adalah menjalankan layanan web, basis data, atau aplikasi internal sebagai container rootless yang dikelola systemd dengan Quadlet. Container memudahkan pembaruan image dan isolasi dependensi, tetapi data tetap harus disimpan di volume host dan akses jaringan diatur lewat firewalld.

Batasan yang perlu diingat: container rootless tidak dapat mempublikasikan port di bawah 1024 secara default, data di dalam container hilang saat container dihapus, dan image pihak ketiga perlu diperiksa asal serta isinya sebelum dijalankan.

## Checklist

- [ ] Perbedaan container dan VM dipahami beserta kapan masing-masing dipakai.
- [ ] Konsep image, instance, OCI, lapisan immutable, dan lapisan writable dipahami.
- [ ] Nama image lengkap (registry, namespace, image, tag) dipahami.
- [ ] `podman info` menunjukkan mode rootless dan lokasi penyimpanan.
- [ ] Pemisahan penyimpanan rootless dan rootful dipahami.
- [ ] Data penting direncanakan untuk disimpan di volume host, bukan di layer container.

Pelajaran terkait: [Membuat Container dengan Podman](/system-administration/221-membuat-container-dengan-podman), [Registry Image Container](/system-administration/223-registry-image-container), dan [Guided Exercise: Membuat Container](/system-administration/222-guided-exercise-membuat-container).
