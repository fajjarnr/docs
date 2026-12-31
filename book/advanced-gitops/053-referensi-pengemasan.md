# Referensi: Helm dan Kustomize

Tautan resmi dan bacaan lanjutan dari bagian Additional Resources kursus **Advanced GitOps: Helm & Kustomize**.

## Helm

- [Dokumentasi Resmi Helm](https://helm.sh/docs/): panduan Chart, templating, dan perintah CLI.
- [Helm Chart Hooks](https://helm.sh/docs/topics/charts_hooks/): dokumentasi hook `pre` dan `post` untuk install, upgrade, dan delete.
- [Artifact Hub](https://artifacthub.io/): direktori Chart komunitas terverifikasi.
- [Using Helm on OpenShift](https://docs.openshift.com/container-platform/4.12/nodes/pods/nodes-pods-plugins.html): dukungan Helm pada OpenShift Container Platform.

## Kustomize

- [Dokumentasi Resmi Kustomize](https://kustomize.io/): sintaks base, overlay, dan patch.
- [Kubernetes Kustomize Guide](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/): pengelolaan sumber daya tanpa templat.
- [Declarative Management with Kustomize](https://kustomize.io/): rujukan penerapan `oc apply -k`.

## Strategi dan argo CD

- [Argo CD: Kustomize](https://argo-cd.readthedocs.io/en/stable/user-guide/kustomize/): termasuk pola *Using Helm with Kustomize*.
- [Argo CD: Supported Tooling](https://argo-cd.readthedocs.io/en/stable/user-guide/tooling/): integrasi Helm, Kustomize, dan plugin lain.
- [Red Hat: Helm or Kustomize?](https://www.redhat.com/en/blog/helm-vs-kustomize-how-to-make-the-right-choice): sudut pandang arsitek dalam memilih alat.
- [Getting GitOps eBook](https://developers.redhat.com/e-books/getting-gitops-practical-platform-openshift-argo-cd-and-tekton): panduan praktis OpenShift, Argo CD, dan Tekton.
- [OCP Developer Workshop](https://github.com/wpernath/ocp-developer-workshop): repositori materi dan contoh konfigurasi kursus.

## Checklist

- [ ] Saya membuka dokumentasi Helm Hooks dan panduan Kustomize Argo CD sebelum menerapkan pola hibrid.

Pelajaran terkait: [Tujuan Pembelajaran Pengemasan](/advanced-gitops/042-tujuan-pembelajaran-pengemasan).
