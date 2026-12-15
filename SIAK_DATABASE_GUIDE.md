# Panduan Penyesuaian Basis Data SIAK UFD pada Presensi GPS (Google Apps Script)

Berkas ini menjelaskan bagaimana menyesuaikan proyek **Presensi GPS + Selfie** agar berfungsi sesuai dengan rancangan **Sistem Informasi Akademik (SIAK UFD)** yang terdapat pada diagram (ERD, PDM, dan DFD Level 0 & 1).

---

## 1. Perubahan Struktur Basis Data (Google Sheets)

Struktur bawaan proyek ini diperuntukkan bagi karyawan kantor (`Karyawan`, `Presensi`, `Pengaturan`). Untuk menyesuaikannya dengan SIAK UFD, berikut adalah sheet yang dibentuk di Google Sheets:

### A. Sheet `Mahasiswa` (Data Store D1)
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `NIM` | Teks (PK) | Nomor Induk Mahasiswa (e.g. `2024001`) |
| `Nama` | Teks | Nama lengkap mahasiswa |
| `Kode_Prodi` | Teks (FK) | Relasi ke sheet `Prodi` (e.g. `TI`) |
| `Angkatan` | Teks | Tahun angkatan (e.g. `2024`) |
| `PIN` | Teks | 4–6 digit angka untuk login presensi |
| `Aktif` | Teks | `ya` / `tidak` |

### B. Sheet `Dosen` (Data Store D4)
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `Kode_Dosen` | Teks (PK) | e.g. `DSN-001` |
| `NIP` | Teks | Nomor Induk Pegawai dosen |
| `Nama` | Teks | Nama dosen beserta gelar |
| `Kode_Prodi` | Teks (FK) | Prodi homebase dosen |
| `PIN` | Teks | PIN login dosen |
| `Aktif` | Teks | `ya` / `tidak` |

### C. Sheet `Mata_Kuliah` (Data Store D2)
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `Kode_MTK` | Teks (PK) | e.g. `TI101` |
| `Nama_MTK` | Teks | e.g. `Basis Data` |
| `SKS` | Angka | Beban SKS (e.g. `3`) |
| `Semester` | Angka | Semester matkul (e.g. `3`) |
| `Kode_Prodi` | Teks (FK) | Prodi pemilik matkul |

### D. Sheet `Jadwal_Pengampu` (Relasi Dosen Mengampu Matkul)
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `ID_Jadwal` | Teks (PK) | e.g. `JADWAL-01` |
| `Kode_MTK` | Teks (FK) | Kode mata kuliah |
| `Kode_Dosen` | Teks (FK) | Dosen yang mengajar |
| `Hari` | Teks | e.g. `Senin` |
| `Jam_Mulai` | Teks | e.g. `08:00` |
| `Jam_Selesai` | Teks | e.g. `10:30` |
| `Ruang` | Teks | Ruang kelas / Lab |

### E. Sheet `Presensi` (Catatan Presensi Perkuliahan GPS + Selfie)
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `Waktu` | Timestamp | Tanggal & jam presensi |
| `Tanggal` | Tanggal | `YYYY-MM-DD` |
| `NIM` | Teks (FK) | Mahasiswa yang hadir |
| `Nama` | Teks | Nama mahasiswa |
| `ID_Jadwal` | Teks (FK) | Jadwal perkuliahan yang dihadiri |
| `Mata_Kuliah` | Teks | Nama mata kuliah |
| `Status` | Teks | `Tepat Waktu` / `Telat` |
| `Telat (menit)` | Angka | Jumlah menit keterlambatan |
| `Jarak (m)` | Angka | Jarak dari radius kampus |
| `Akurasi (m)` | Angka | Akurasi GPS |
| `Foto` | URL | Link foto selfie di Google Drive |

### F. Sheet `FRS_Nilai` (Data Store D3 & D6)
Hasil presensi diakumulasi menjadi komponen **Absen** di FRS:
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `ID_FRS` | Teks (PK) | e.g. `FRS-2024-001` |
| `NIM` | Teks (FK) | Mahasiswa |
| `Kode_MTK` | Teks (FK) | Mata kuliah |
| `Tahun_Ajaran` | Teks | e.g. `2024/2025-1` |
| `Status_FRS` | Teks | `Diajukan` / `Disetujui` / `Ditolak` |
| `Absen` | Angka | Dihitung otomatis dari persentase kehadiran (0–100%) |
| `Attitude` | Angka | 0–100 (input Dosen) |
| `Quiz` | Angka | 0–100 (input Dosen) |
| `Tugas` | Angka | 0–100 (input Dosen) |
| `UTS` | Angka | 0–100 (input Dosen) |
| `UAS` | Angka | 0–100 (input Dosen) |
| `Nilai_Akhir` | Angka | Bobot akumulasi |
| `Nilai_Huruf` | Teks | `A`, `B+`, `B`, `C`, `D`, `E` |
| `Status_Publish` | Teks | `ya` / `tidak` (validasi BAK) |

---

## 2. Integrasi dengan FigCraft

1. **Alur Desain ke Kode**:
   - Buat wireframe/UI di **FigCraft** untuk tampilan:
     - Layar Mahasiswa: Form login NIM/PIN, pemilihan mata kuliah hari ini, peta radius kampus, kamera selfie, dan tombol absen.
     - Layar Dosen/Admin: Tabel rekap kehadiran per matkul dan form input nilai (Quiz, Tugas, UTS, UAS).
   - Gunakan **FigCraft MCP** untuk mengekstrak struktur frame visual menjadi kode CSS/HTML yang dimasukkan ke `index.html` dan `admin.html`.
2. **Mock Data**:
   - Manfaatkan data tabel di atas untuk membuat prototype di FigCraft agar data mata kuliah, nama dosen, dan mahasiswa tampak nyata saat dipresentasikan.

