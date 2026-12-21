# Terraform dasar: provider, state, dan modul

Infrastructure as Code (IaC) berarti mendefinisikan infrastruktur dalam file yang bisa di-review, di-version-control, dan diterapkan berulang kali. Terraform adalah salah satu alat paling umum untuk itu. Ia bekerja secara deklaratif: Anda menulis keadaan yang diinginkan, lalu Terraform menghitung langkah untuk mencapainya. Bab ini membahas alur kerja dasar, state, variabel, modul, dan cara meninjau rencana perubahan.

## Alur kerja deklaratif

Terraform menggunakan beberapa perintah inti:

```bash
terraform init
terraform plan
terraform apply
terraform destroy
```

`init` mengunduh provider dan menyiapkan direktori kerja. `plan` membandingkan konfigurasi dengan state dan menampilkan perubahan yang akan dilakukan. `apply` menjalankan perubahan tersebut. `destroy` menghapus semua resource yang dikelola.

Perbedaan penting dari skrip imperatif: Terraform tidak sekadar menjalankan perintah berurutan. Ia membangun graf dependensi dari referensi antar resource, lalu membuat, memperbarui, atau menghapus resource sesuai selisih antara konfigurasi dan state. Jika Anda menulis konfigurasi yang sama dua kali, `apply` kedua tidak melakukan perubahan apa pun. Sifat idempoten inilah yang membuat Terraform dapat diulang dan aman dipakai di pipeline.

Provider adalah plugin yang menghubungkan Terraform dengan API penyedia cloud. Provider dideklarasikan beserta versinya agar hasilnya dapat direproduksi:

```hcl
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.region
}
```

Mengunci versi provider penting karena perubahan versi mayor bisa mengubah perilaku resource. Tanpa kunci versi, `init` di mesin lain bisa mengunduh versi yang berbeda dan menghasilkan rencana yang berbeda.

## State dan locking

Terraform menyimpan pemetaan antara resource di konfigurasi dan resource nyata di cloud dalam file state. State berisi ID resource, atribut, dan dependensi. Karena itu state adalah bagian kritis: jika hilang, Terraform tidak tahu resource mana yang sudah ada, dan bisa mencoba membuat duplikat. Jika bocor, state dapat memuat data sensitif.

Untuk kerja tim, state tidak boleh disimpan di laptop masing-masing. Gunakan backend remote, misalnya object storage dengan versioning:

```hcl
terraform {
  backend "s3" {
    bucket         = "my-terraform-state"
    key            = "app/prod/terraform.tfstate"
    region         = "ap-southeast-1"
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
}
```

Backend remote menyediakan penyimpanan bersama dan penguncian (state locking) sehingga dua orang atau dua pipeline tidak menjalankan `apply` bersamaan. Tanpa locking, dua apply paralel dapat saling menimpa dan merusak state. Aktifkan versioning pada bucket backend agar state lama bisa dipulihkan. File state juga harus di-ignore dari Git, termasuk file `*.tfstate` dan `*.tfstate.backup`.

Ada dua perintah yang perlu dihindari kecuali dalam kondisi darurat: `terraform state rm` dan `terraform import` tanpa memahami akibatnya. Keduanya memutus atau menambah hubungan antara state dan resource nyata, dan kesalahan di sini bisa membuat resource dihapus tanpa sengaja pada apply berikutnya.

## Variabel dan output

Variabel membuat konfigurasi dapat dipakai ulang antar environment. Beri tipe dan validasi agar kesalahan cepat terdeteksi:

```hcl
variable "region" {
  type    = string
  default = "ap-southeast-1"
}

variable "instance_count" {
  type    = number
  default = 2
  validation {
    condition     = var.instance_count >= 1 && var.instance_count <= 10
    error_message = "instance_count harus antara 1 dan 10"
  }
}
```

Nilai variabel dapat diberikan lewat file `.tfvars`, environment variable `TF_VAR_`, atau argumen `-var`. File `.tfvars` yang berisi nilai sensitif jangan di-commit. Untuk nilai sensitif, tandai variabel dengan `sensitive = true`, tetapi ketahuilah bahwa penandaan ini hanya menyembunyikan nilai dari output terminal; nilainya tetap tersimpan di state.

Output mengekspos nilai yang dibutuhkan modul lain atau operator, misalnya alamat load balancer atau nama bucket. Output juga bisa ditandai `sensitive`. Gunakan output secukupnya agar antarmuka modul tetap jelas.

## Modul

Modul adalah kumpulan konfigurasi Terraform yang dipanggil dari root module. Modul memungkinkan Anda membungkus pola yang berulang, misalnya jaringan dan layanan aplikasi, lalu memakainya di beberapa environment:

```hcl
module "network" {
  source = "./modules/network"
  cidr   = "10.0.0.0/16"
  azs    = ["ap-southeast-1a", "ap-southeast-1b"]
}

module "app" {
  source        = "./modules/app"
  vpc_id        = module.network.vpc_id
  subnet_ids    = module.network.private_subnet_ids
  instance_type = "t3.small"
}
```

Modul yang baik memiliki antarmuka yang jelas: variabel input dengan tipe dan validasi, output yang dibutuhkan pemanggil, dan dokumentasi singkat. Hindari modul yang mencoba mengakomodasi semua kemungkinan lewat puluhan flag boolean; lebih baik modul kecil yang fokus. Untuk modul eksternal dari registry, kunci versinya (`version = "1.2.0"`) agar perubahan pihak ketiga tidak tiba-tiba mengubah rencana.

## Drift dan review rencana

Drift adalah perbedaan antara state dan kondisi nyata di cloud, biasanya karena perubahan manual lewat konsol. `terraform plan` akan menampilkan perubahan yang diperlukan untuk mengembalikan kondisi ke konfigurasi. Jalankan `plan` secara berkala di pipeline untuk mendeteksi drift, dan jangan biarkan perubahan manual berjalan tanpa disadari.

Sebelum `apply`, selalu baca rencana dengan cermat. Perhatikan simbol `+` (create), `~` (update), dan `-` (destroy). Perubahan yang diganti paksa (replace) ditandai `-/+` dan bisa menghapus data jika resource-nya stateful. Di pipeline, simpan output `plan` sebagai artifact atau komentar di pull request, lalu minta `apply` hanya setelah rencana disetujui. Terapkan juga `-lock=false` hanya jika benar-benar tahu risikonya; default locking sebaiknya dibiarkan aktif.

## Ringkasan praktik

- Kunci versi Terraform dan provider di setiap root module.
- Simpan state di backend remote dengan enkripsi, versioning, dan locking.
- Jangan pernah commit file state atau `.tfvars` yang berisi rahasia.
- Beri tipe dan validasi pada variabel, dan gunakan modul untuk pola berulang.
- Selalu review `plan` sebelum `apply`, terutama resource yang akan diganti atau dihapus.
