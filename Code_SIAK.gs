/**
 * Presensi GPS + Selfie — Versi Sistem Informasi Akademik (SIAK UFD)
 *
 * Kredit: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id.
 * Lisensi MIT + wajib atribusi (lihat LICENSE).
 * Disesuaikan untuk basis data SIAK UFD (Mahasiswa, Dosen, Mata Kuliah, Jadwal, FRS Nilai).
 */

var SHEET_MAHASISWA = 'Mahasiswa';
var SHEET_DOSEN = 'Dosen';
var SHEET_MATAKULIAH = 'Mata_Kuliah';
var SHEET_JADWAL = 'Jadwal_Pengampu';
var SHEET_PRESENSI = 'Presensi';
var SHEET_FRS = 'FRS_Nilai';
var SHEET_PENGATURAN = 'Pengaturan';

var KOLOM_PRESENSI = [
  'Waktu', 'Tanggal', 'NIM', 'Nama', 'ID_Jadwal', 'Mata_Kuliah',
  'Status', 'Telat (menit)', 'Jarak (m)', 'Akurasi (m)', 'Latitude', 'Longitude', 'Foto', 'Perangkat'
];

var LOGO_URL = '';
var LOGO_INISIAL = 'U';

function logoUrl_() {
  var u = String(LOGO_URL || '').trim();
  var m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? 'https://lh3.googleusercontent.com/d/' + m[1] : u;
}

var PENGATURAN_AWAL = [
  ['nama_kampus', 'Kampus SIAK UFD', 'Nama instansi/kampus yang tampil di aplikasi'],
  ['lat_kampus', '-6.917464', 'Latitude titik kampus (klik kanan di Google Maps)'],
  ['lng_kampus', '107.619123', 'Longitude titik kampus'],
  ['radius_meter', '150', 'Jarak maksimal radius dari titik kampus'],
  ['akurasi_maks', '150', 'Tolak jika akurasi GPS lebih buruk dari ini (meter)'],
  ['toleransi_menit', '15', 'Toleransi keterlambatan jam mulai kuliah (menit)'],
  ['wajib_foto', 'ya', 'ya / tidak'],
  ['kunci_admin', 'admin-siak-123', 'Kata sandi halaman admin/operator BAK (?page=admin)'],
  ['folder_foto_id', '', 'Diisi otomatis oleh setup()']
];

// ===================== Halaman =====================
function doGet(e) {
  var page = (e && e.parameter && e.parameter.page) || 'index';
  var file = page === 'admin' ? 'admin' : 'index';
  var t = HtmlService.createTemplateFromFile(file);
  t.logoUrl = logoUrl_();
  t.logoInisial = LOGO_INISIAL;
  return t.evaluate()
    .setTitle(page === 'admin' ? 'BAK & Dosen - SIAK UFD' : 'Presensi Mahasiswa - SIAK UFD')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

// ===================== Setup Otomatis Basis Data =====================
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Buka skrip ini dari Google Sheet (Ekstensi → Apps Script).');

  // 1. Sheet Mahasiswa
  var mhs = ss.getSheetByName(SHEET_MAHASISWA) || ss.insertSheet(SHEET_MAHASISWA);
  if (mhs.getLastRow() === 0) {
    mhs.appendRow(['NIM', 'Nama', 'Kode_Prodi', 'Angkatan', 'PIN', 'Aktif']);
    mhs.appendRow(['2024001', 'Ahmad Farhan', 'TI', '2024', '1234', 'ya']);
    mhs.appendRow(['2024002', 'Annisa Putri', 'TI', '2024', '5678', 'ya']);
    mhs.appendRow(['2024003', 'Rizky Ramadhan', 'SI', '2024', '4321', 'ya']);
    mhs.getRange('E:E').setNumberFormat('@');
    gayaHeader_(mhs, 6);
  }

  // 2. Sheet Dosen
  var dsn = ss.getSheetByName(SHEET_DOSEN) || ss.insertSheet(SHEET_DOSEN);
  if (dsn.getLastRow() === 0) {
    dsn.appendRow(['Kode_Dosen', 'NIP', 'Nama', 'Kode_Prodi', 'PIN', 'Aktif']);
    dsn.appendRow(['DSN-001', '198501152010121001', 'Dr. Ir. Hendra Wijaya, M.T.', 'TI', '9999', 'ya']);
    dsn.appendRow(['DSN-002', '198807212015042002', 'Siti Rahmawati, S.Kom., M.Cs.', 'TI', '8888', 'ya']);
    dsn.getRange('E:E').setNumberFormat('@');
    gayaHeader_(dsn, 6);
  }

  // 3. Sheet Mata Kuliah
  var mtk = ss.getSheetByName(SHEET_MATAKULIAH) || ss.insertSheet(SHEET_MATAKULIAH);
  if (mtk.getLastRow() === 0) {
    mtk.appendRow(['Kode_MTK', 'Nama_MTK', 'SKS', 'Semester', 'Kode_Prodi']);
    mtk.appendRow(['TI101', 'Basis Data', 3, 3, 'TI']);
    mtk.appendRow(['TI102', 'Pemrograman Web', 3, 3, 'TI']);
    mtk.appendRow(['SI101', 'Analisis & Perancangan Sistem', 3, 3, 'SI']);
    gayaHeader_(mtk, 5);
  }

  // 4. Sheet Jadwal Pengampu (Relasi Dosen Mengampu Matkul)
  var jdw = ss.getSheetByName(SHEET_JADWAL) || ss.insertSheet(SHEET_JADWAL);
  if (jdw.getLastRow() === 0) {
    jdw.appendRow(['ID_Jadwal', 'Kode_MTK', 'Nama_MTK', 'Kode_Dosen', 'Hari', 'Jam_Mulai', 'Jam_Selesai', 'Ruang']);
    jdw.appendRow(['JADWAL-01', 'TI101', 'Basis Data', 'DSN-001', 'Senin', '08:00', '10:30', 'Lab Komputer 1']);
    jdw.appendRow(['JADWAL-02', 'TI102', 'Pemrograman Web', 'DSN-002', 'Selasa', '10:30', '13:00', 'Lab Komputer 2']);
    jdw.appendRow(['JADWAL-03', 'SI101', 'Analisis Sistem', 'DSN-001', 'Rabu', '08:00', '10:30', 'Ruang 301']);
    gayaHeader_(jdw, 8);
  }

  // 5. Sheet Presensi (Catatan Kehadiran)
  var prs = ss.getSheetByName(SHEET_PRESENSI) || ss.insertSheet(SHEET_PRESENSI);
  if (prs.getLastRow() === 0) {
    prs.appendRow(KOLOM_PRESENSI);
    gayaHeader_(prs, KOLOM_PRESENSI.length);
    prs.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    prs.getRange('B:B').setNumberFormat('@');
  }

  // 6. Sheet FRS & Nilai (Data Store D3 & D6)
  var frs = ss.getSheetByName(SHEET_FRS) || ss.insertSheet(SHEET_FRS);
  if (frs.getLastRow() === 0) {
    frs.appendRow(['ID_FRS', 'NIM', 'Kode_MTK', 'Tahun_Ajaran', 'Status_FRS', 'Absen', 'Attitude', 'Quiz', 'Tugas', 'UTS', 'UAS', 'Nilai_Akhir', 'Nilai_Huruf', 'Status_Publish']);
    frs.appendRow(['FRS-01', '2024001', 'TI101', '2024/2025-1', 'Disetujui', 100, 90, 85, 88, 80, 85, 87.5, 'A', 'ya']);
    frs.appendRow(['FRS-02', '2024001', 'TI102', '2024/2025-1', 'Disetujui', 90, 85, 80, 80, 75, 80, 81.0, 'B+', 'ya']);
    frs.appendRow(['FRS-03', '2024002', 'TI101', '2024/2025-1', 'Disetujui', 80, 80, 75, 78, 70, 75, 75.8, 'B', 'tidak']);
    gayaHeader_(frs, 14);
  }

  // 7. Sheet Pengaturan
  var cfgSheet = ss.getSheetByName(SHEET_PENGATURAN) || ss.insertSheet(SHEET_PENGATURAN);
  if (cfgSheet.getLastRow() === 0) {
    cfgSheet.appendRow(['Kunci', 'Nilai', 'Keterangan']);
    PENGATURAN_AWAL.forEach(function (r) { cfgSheet.appendRow(r); });
    cfgSheet.getRange('B:B').setNumberFormat('@');
    gayaHeader_(cfgSheet, 3);
    cfgSheet.autoResizeColumns(1, 3);
  }

  // Folder Foto Presensi
  var cfg = bacaPengaturan_();
  if (!cfg.folder_foto_id) {
    var folder = DriveApp.createFolder('Foto Presensi SIAK - ' + ss.getName());
    simpanPengaturan_('folder_foto_id', folder.getId());
  }

  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);

  tryAlert_('Setup SIAK UFD selesai. Sheet Mahasiswa, Dosen, Mata Kuliah, Jadwal, Presensi, dan FRS telah siap.');
}

function gayaHeader_(sh, n) {
  sh.getRange(1, 1, 1, n).setFontWeight('bold').setBackground('#0b1f3a').setFontColor('#ffffff');
  sh.setFrozenRows(1);
}
function tryAlert_(m) { try { SpreadsheetApp.getUi().alert(m); } catch (e) { Logger.log(m); } }

// ===================== Pengaturan Helper =====================
function bacaPengaturan_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PENGATURAN);
  var cfg = {};
  if (!sh) return cfg;
  sh.getDataRange().getValues().slice(1).forEach(function (r) { if (r[0]) cfg[String(r[0]).trim()] = String(r[1]).trim(); });
  return cfg;
}
function simpanPengaturan_(kunci, nilai) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PENGATURAN);
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (v[i][0] === kunci) { sh.getRange(i + 1, 2).setValue(nilai); return; }
  sh.appendRow([kunci, nilai, '']);
}

// ===================== Logika Jarak & Haversine =====================
function haversine_(lat1, lng1, lat2, lng2) {
  var R = 6371000, rad = Math.PI / 180;
  var dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
function keMenit_(hhmm) { var p = String(hhmm || '00:00').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }

// ===================== API Autentikasi Mahasiswa =====================
function cariMahasiswa_(nim, pin) {
  var v = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_MAHASISWA).getDataRange().getDisplayValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]).trim().toUpperCase() === String(nim).trim().toUpperCase()) {
      if (String(v[i][5]).toLowerCase() === 'tidak') return { error: 'Akun mahasiswa dinonaktifkan. Hubungi BAK.' };
      if (String(v[i][4]).trim() !== String(pin).trim()) return { error: 'PIN mahasiswa salah.' };
      return { nim: v[i][0], nama: v[i][1], prodi: v[i][2], angkatan: v[i][3] };
    }
  }
  return { error: 'NIM tidak terdaftar di sistem SIAK.' };
}

function getDaftarJadwalKuliah_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_JADWAL);
  if (!sh || sh.getLastRow() < 2) return [];
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 8).getDisplayValues();
  return v.map(function(r) {
    return {
      idJadwal: r[0],
      kodeMtk: r[1],
      namaMtk: r[2],
      kodeDosen: r[3],
      hari: r[4],
      jamMulai: r[5],
      jamSelesai: r[6],
      ruang: r[7]
    };
  });
}

function cekMahasiswa(nim, pin) {
  var mhs = cariMahasiswa_(nim, pin);
  if (mhs.error) return mhs;
  mhs.jadwal = getDaftarJadwalKuliah_();
  mhs.riwayatHariIni = riwayatPresensiHariIni_(mhs.nim);
  return mhs;
}

function riwayatPresensiHariIni_(nim) {
  var tz = Session.getScriptTimeZone();
  var tgl = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PRESENSI);
  var n = sh.getLastRow();
  if (n < 2) return [];
  var mulai = Math.max(2, n - 1000);
  var v = sh.getRange(mulai, 1, n - mulai + 1, 6).getDisplayValues();
  return v.filter(function (r) { return r[1] === tgl && String(r[2]).toUpperCase() === String(nim).toUpperCase(); })
          .map(function (r) { return { idJadwal: r[4], matkul: r[5] }; });
}

function getInfo() {
  var cfg = bacaPengaturan_();
  return {
    kantor: cfg.nama_kampus || 'Kampus SIAK UFD',
    lat: +cfg.lat_kampus,
    lng: +cfg.lng_kampus,
    radius: +cfg.radius_meter || 150,
    toleransiMenit: +cfg.toleransi_menit || 15,
    wajibFoto: String(cfg.wajib_foto).toLowerCase() === 'ya',
    zona: Session.getScriptTimeZone()
  };
}

// ===================== Simpan Presensi Kuliah =====================
function absen(data) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, pesan: 'Server sibuk, coba beberapa saat lagi.' };
  try {
    var mhs = cariMahasiswa_(data.nim || data.id, data.pin);
    if (mhs.error) return { ok: false, pesan: mhs.error };

    var cfg = bacaPengaturan_();
    data.lat = parseFloat(data.lat);
    data.lng = parseFloat(data.lng);
    data.akurasi = parseFloat(data.akurasi) || 0;

    if (!isFinite(data.lat) || !isFinite(data.lng)) return { ok: false, pesan: 'Lokasi tidak terbaca. Aktifkan GPS HP Anda.' };
    var akurasiMaks = +cfg.akurasi_maks || 150;
    if (data.akurasi > akurasiMaks) return { ok: false, pesan: 'Sinyal GPS kurang akurat (±' + Math.round(data.akurasi) + ' m). Pindah ke ruang terbuka.' };

    var jarak = Math.round(haversine_(+cfg.lat_kampus, +cfg.lng_kampus, data.lat, data.lng));
    var radius = +cfg.radius_meter || 150;
    if (jarak > radius) return { ok: false, pesan: 'Anda berada ' + jarak + ' m dari ' + cfg.nama_kampus + '. Radius maksimal ' + radius + ' m.' };

    // Cek apakah sudah absen untuk jadwal ini hari ini
    var riwayat = riwayatPresensiHariIni_(mhs.nim);
    var sudahAbsen = riwayat.some(function(r) { return r.idJadwal === data.idJadwal; });
    if (sudahAbsen) return { ok: false, pesan: 'Anda sudah presensi untuk mata kuliah ini hari ini.' };

    if (String(cfg.wajib_foto).toLowerCase() === 'ya' && !data.foto) return { ok: false, pesan: 'Foto selfie kehadiran wajib diambil.' };

    var tz = Session.getScriptTimeZone(), now = new Date();
    var jamMenitSekarang = +Utilities.formatDate(now, tz, 'H') * 60 + +Utilities.formatDate(now, tz, 'm');

    // Validasi jam mulai jadwal (jika data jadwal dikirim)
    var jamMulaiJadwal = data.jamMulai ? keMenit_(data.jamMulai) : jamMenitSekarang;
    var batasTelat = jamMulaiJadwal + (+cfg.toleransi_menit || 15);
    var telat = Math.max(0, jamMenitSekarang - jamMulaiJadwal);
    var status = jamMenitSekarang > batasTelat ? 'Telat' : 'Tepat Waktu';

    // Simpan Foto ke Google Drive
    var urlFoto = '';
    if (data.foto) {
      var m = String(data.foto).match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
      if (m) {
        var namaFile = Utilities.formatDate(now, tz, 'yyyyMMdd-HHmmss') + '_' + mhs.nim + '_' + (data.kodeMtk || 'KULIAH') + '.jpg';
        var blob = Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/jpeg', namaFile);
        var folder = DriveApp.getFolderById(cfg.folder_foto_id);
        urlFoto = folder.createFile(blob).getUrl();
      }
    }

    // Catat ke Sheet Presensi
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PRESENSI).appendRow([
      now, Utilities.formatDate(now, tz, 'yyyy-MM-dd'), mhs.nim, mhs.nama,
      data.idJadwal || '-', data.namaMtk || 'Perkuliahan',
      status, telat, jarak, Math.round(data.akurasi), data.lat, data.lng, urlFoto, String(data.perangkat || '').slice(0, 120)
    ]);

    // Update akumulasi nilai absen ke Sheet FRS_Nilai otomatis
    updateKomponenAbsenFRS_(mhs.nim, data.kodeMtk);

    return {
      ok: true,
      nama: mhs.nama,
      matkul: data.namaMtk || 'Kuliah',
      status: status,
      telat: telat,
      jarak: jarak,
      jam: Utilities.formatDate(now, tz, 'HH:mm')
    };
  } finally {
    lock.releaseLock();
  }
}

// Otomatis memperbarui persentase Absen di FRS
function updateKomponenAbsenFRS_(nim, kodeMtk) {
  if (!kodeMtk) return;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var frsSheet = ss.getSheetByName(SHEET_FRS);
  if (!frsSheet || frsSheet.getLastRow() < 2) return;

  var v = frsSheet.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][1]).trim().toUpperCase() === String(nim).trim().toUpperCase() &&
        String(v[i][2]).trim().toUpperCase() === String(kodeMtk).trim().toUpperCase()) {
      var absenLama = parseFloat(v[i][5]) || 0;
      var absenBaru = Math.min(100, absenLama + 7.14); // Asumsi 14 pertemuan kuliah (100 / 14 = 7.14%)
      frsSheet.getRange(i + 1, 6).setValue(Math.round(absenBaru));
      break;
    }
  }
}

// ===================== API Admin BAK & Dosen =====================
function cekAdmin_(kunci) {
  var cfg = bacaPengaturan_();
  if (!kunci || kunci !== cfg.kunci_admin) throw new Error('Kunci admin salah.');
  return cfg;
}

/** Rekap kehadiran mahasiswa per mata kuliah / jadwal untuk Dosen & Operator BAK */
function rekapKuliah(kunci, idJadwal, tgl) {
  cekAdmin_(kunci);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shPresensi = ss.getSheetByName(SHEET_PRESENSI);
  var shMhs = ss.getSheetByName(SHEET_MAHASISWA);
  
  var semuaMhs = shMhs.getDataRange().getDisplayValues().slice(1)
    .filter(function(r) { return r[0] && String(r[5]).toLowerCase() !== 'tidak'; })
    .map(function(r) { return { nim: r[0], nama: r[1], prodi: r[2] }; });

  var rowsPresensi = shPresensi.getLastRow() > 1 ? 
    shPresensi.getRange(2, 1, shPresensi.getLastRow() - 1, KOLOM_PRESENSI.length).getDisplayValues() : [];

  var filtered = rowsPresensi.filter(function(r) {
    var cocokJadwal = idJadwal ? r[4] === idJadwal : true;
    var cocokTgl = tgl ? r[1] === tgl : true;
    return cocokJadwal && cocokTgl;
  });

  return {
    daftarJadwal: getDaftarJadwalKuliah_(),
    baris: semuaMhs.map(function(m) {
      var p = filtered.filter(function(r) { return r[2] === m.nim; })[0];
      return {
        nim: m.nim,
        nama: m.nama,
        prodi: m.prodi,
        hadir: !!p,
        jam: p ? p[0].slice(11, 16) : '-',
        matkul: p ? p[5] : '-',
        status: p ? p[6] : 'Belum hadir',
        telat: p ? +p[7] : 0,
        jarak: p ? +p[8] : '-',
        foto: p ? p[12] : ''
      };
    })
  };
}

/** Ambil data nilai FRS untuk diinput oleh Dosen */
function getNilaiFRS(kunci, kodeMtk) {
  cekAdmin_(kunci);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var frsSheet = ss.getSheetByName(SHEET_FRS);
  if (!frsSheet || frsSheet.getLastRow() < 2) return [];

  var v = frsSheet.getDataRange().getDisplayValues().slice(1);
  return v.filter(function(r) { return !kodeMtk || r[2] === kodeMtk; }).map(function(r) {
    return {
      idFrs: r[0],
      nim: r[1],
      kodeMtk: r[2],
      tahunAjaran: r[3],
      statusFrs: r[4],
      absen: +r[5] || 0,
      attitude: +r[6] || 0,
      quiz: +r[7] || 0,
      tugas: +r[8] || 0,
      uts: +r[9] || 0,
      uas: +r[10] || 0,
      nilaiAkhir: +r[11] || 0,
      nilaiHuruf: r[12] || 'E',
      statusPublish: r[13] || 'tidak'
    };
  });
}

/** Simpan nilai mahasiswa (input oleh Dosen & validasi BAK) */
function simpanNilaiFRS(kunci, dataNilai) {
  cekAdmin_(kunci);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var frsSheet = ss.getSheetByName(SHEET_FRS);
  if (!frsSheet || frsSheet.getLastRow() < 2) return { ok: false, pesan: 'Sheet FRS kosong.' };

  var v = frsSheet.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (v[i][0] === dataNilai.idFrs) {
      var att = parseFloat(dataNilai.attitude) || 0;
      var qz = parseFloat(dataNilai.quiz) || 0;
      var tgs = parseFloat(dataNilai.tugas) || 0;
      var uts = parseFloat(dataNilai.uts) || 0;
      var uas = parseFloat(dataNilai.uas) || 0;
      var abs = parseFloat(v[i][5]) || 0; // Komponen absen dari presensi

      // Hitung Nilai Akhir: Absen 10%, Attitude 10%, Quiz 15%, Tugas 15%, UTS 25%, UAS 25%
      var na = Math.round((abs * 0.1) + (att * 0.1) + (qz * 0.15) + (tgs * 0.15) + (uts * 0.25) + (uas * 0.25));
      var nh = 'E';
      if (na >= 85) nh = 'A';
      else if (na >= 80) nh = 'A-';
      else if (na >= 75) nh = 'B+';
      else if (na >= 70) nh = 'B';
      else if (na >= 65) nh = 'B-';
      else if (na >= 60) nh = 'C+';
      else if (na >= 55) nh = 'C';
      else if (na >= 40) nh = 'D';

      frsSheet.getRange(i + 1, 7).setValue(att);
      frsSheet.getRange(i + 1, 8).setValue(qz);
      frsSheet.getRange(i + 1, 9).setValue(tgs);
      frsSheet.getRange(i + 1, 10).setValue(uts);
      frsSheet.getRange(i + 1, 11).setValue(uas);
      frsSheet.getRange(i + 1, 12).setValue(na);
      frsSheet.getRange(i + 1, 13).setValue(nh);
      return { ok: true, nilaiAkhir: na, nilaiHuruf: nh };
    }
  }
  return { ok: false, pesan: 'ID FRS tidak ditemukan.' };
}


