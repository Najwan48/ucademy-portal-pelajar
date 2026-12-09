import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
// Import ProtectedRoute
import ProtectedRoute from "./components/routes/ProtectedRoute";

import AuthLayout from "./layouts/auth/AuthLayout";
import AdminDashboardLayout from "./layouts/admin/DashboardLayout";
import DosenDashboardLayout from "./layouts/dosen/DashboardLayout";
import MobileShell from "./layouts/mahasiswa/MobileShell";
import LoginForm from "./components/auth/LoginForm";
import MobileLogin from "./pages/auth/MobileLogin";
import RegisterForm from "./components/auth/RegistrasiForm";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import AuthCallback from "./pages/auth/AuthCallback";
import SsoCallback from "./pages/auth/SsoCallback";
import RedirectToEportal from "./pages/auth/RedirectToEportal";
import MobileOnly from "./pages/auth/MobileOnly";
import DosenDashboard from "./pages/dosen/Dashboard";
import KelolaSesiPertemuan from "./pages/dosen/KelolaSesiPertemuan";
import DetailSesiKelas from "./pages/dosen/DetailSesiKelas";
import DetailPertemuanTabs from "./pages/dosen/DetailPertemuanTabs";
import MonitoringProgres from "./pages/dosen/MonitoringProgres";
import DetailMonitoringProgres from "./pages/dosen/DetailMonitoringProgres";
import ForumDiskusiMahasiswa from "./pages/dosen/ForumDiskusi";
import VerifikasiSertifikat from "./pages/dosen/VerifikasiSertifikat";
import HasilEvaluasi from "./pages/dosen/HasilEvaluasi";
import ProfilPengajar from "./pages/dosen/ProfilPengajar";
import MahasiswaDashboard from "./pages/mahasiswa/Dashboard";
import DaftarKursus from "./pages/mahasiswa/DaftarKursus";
import DetailKursus from "./pages/mahasiswa/DetailKursus";
import MateriKursus from "./pages/mahasiswa/MateriKursus";
import Materi from "./pages/mahasiswa/Materi";
import ProgresBelajar from "./pages/mahasiswa/ProgresBelajar";
import DetailProgres from "./pages/mahasiswa/DetailProgres";
import JadwalKelas from "./pages/mahasiswa/JadwalKelas";
import DetailSesi from "./pages/mahasiswa/DetailSesi";
import TugasKuis from "./pages/mahasiswa/TugasKuis";
import ForumDiskusiPelajar from "./pages/mahasiswa/ForumDiskusi";
import Evaluasi from "./pages/mahasiswa/Evaluasi";
import LihatNilai from "./pages/mahasiswa/LihatNilai";
import Sertifikat from "./pages/mahasiswa/Sertifikat";
import VerifikasiSertifikatPelajar from "./pages/mahasiswa/VerifikasiSertifikat";
import Notifikasi from "./pages/mahasiswa/Notifikasi";
import Pencarian from "./pages/mahasiswa/Pencarian";
import Profil from "./pages/mahasiswa/Profil";
import UbahPassword from "./pages/mahasiswa/UbahPassword";
import Bantuan from "./pages/mahasiswa/Bantuan";
import TentangKami from "./pages/mahasiswa/TentangKami";

import AdminDashboard from "./pages/admin/Dashboard";
import KelolaPengguna from "./pages/admin/KelolaPengguna";
import KelolaKelas from "./pages/admin/KelolaKelas";
import KelolaKursus from "./pages/admin/KelolaKursus";
import KelolaJadwalKursus from "./pages/admin/KelolaJadwalKursus";
import KelolaMateriKursus from "./pages/admin/KelolaMateriKursus";
import ForumDiskusi from "./pages/admin/ForumDiskusi";
import KelolaSertifikat from "./pages/admin/KelolaSertifikat";
import VerifikasiPengajar from "./pages/admin/VerifikasiPengajar";
import ProfilAdmin from "./pages/admin/ProfilAdmin";
import KelolaEvaluasi from "./pages/admin/KelolaEvaluasi";
import DetailKelasDummy from "./components/admin/DetailKelasDummy";
import DetailForumDiskusiDummy from "./components/admin/DetailForumDiskusiDummy";
import DetailMateriDummy from "./components/admin/DetailMateriDummy";

function App() {
  return (
    <Router>
      <Routes>
        {/* 1. Alur Otomatis ke Login Admin */}
        <Route path="/" element={<Navigate to="/login-admin" replace />} />

        {/* 2. Grouping Halaman Authentication (Public) */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginForm role="dosen" />} />
          <Route path="/login-admin" element={<LoginForm role="admin" />} />
          <Route path="/login-pelajar" element={<MobileLogin />} />
          <Route path="/sso-redirect" element={<RedirectToEportal />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/sso/callback" element={<SsoCallback />} />
          <Route path="/mobile-only" element={<MobileOnly />} />
        </Route>

        {/* 3. Grouping Halaman Dashboard Dosen (Protected) */}
        <Route
          path="/dosen"
          element={
            <ProtectedRoute allowedRole="dosen">
              <DosenDashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DosenDashboard />} />
          <Route
            path="kelola-sesi-pertemuan"
            element={<KelolaSesiPertemuan />}
          />
          <Route
            path="kelola-sesi-pertemuan/:id"
            element={<DetailKelasDummy title="Detail Kelas Kursus" backTo="/dosen/kelola-sesi-pertemuan" />}
          />
          <Route
            path="kelola-sesi-pertemuan/:id/kelas/:kelasId"
            element={<DetailSesiKelas />}
          />
          <Route
            path="kelola-sesi-pertemuan/:id/kelas/:kelasId/pertemuan/:pertemuanId"
            element={<DetailPertemuanTabs />}
          />
          <Route path="monitoring-progres" element={<MonitoringProgres />} />
          <Route
            path="monitoring-progres/:id"
            element={<DetailKelasDummy title="Detail Kelas Kursus" backTo="/dosen/monitoring-progres" />}
          />
          <Route
            path="monitoring-progres/:id/kelas/:kelasId"
            element={<DetailMonitoringProgres />}
          />
          <Route path="forum-diskusi" element={<ForumDiskusiMahasiswa />} />
          <Route
            path="verifikasi-sertifikat"
            element={<VerifikasiSertifikat />}
          />
          <Route path="hasil-evaluasi" element={<HasilEvaluasi />} />
          <Route path="profil" element={<ProfilPengajar />} />
        </Route>

        {/* 4. Grouping Halaman Portal Pelajar (Protected) */}
        <Route
          path="/mahasiswa"
          element={
            <ProtectedRoute allowedRole="mahasiswa">
              <MobileShell />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<MahasiswaDashboard />} />
          <Route path="kursus" element={<DaftarKursus />} />
          <Route path="kursus/:idJadwal" element={<DetailKursus />} />
          <Route path="kursus/:idJadwal/materi" element={<MateriKursus />} />
          <Route path="materi" element={<Materi />} />
          <Route path="jadwal" element={<JadwalKelas />} />
          <Route path="sesi/:idSesi" element={<DetailSesi />} />
          <Route path="tugas" element={<TugasKuis />} />
          <Route path="forum" element={<ForumDiskusiPelajar />} />
          <Route path="forum/:idSesi" element={<ForumDiskusiPelajar />} />
          <Route path="evaluasi" element={<Evaluasi />} />
          <Route path="evaluasi/:idJadwal" element={<Evaluasi />} />
          <Route path="nilai" element={<LihatNilai />} />
          <Route path="progres" element={<ProgresBelajar />} />
          <Route path="progres/:idJadwal" element={<DetailProgres />} />
          <Route path="sertifikat" element={<Sertifikat />} />
          <Route path="sertifikat/verifikasi" element={<VerifikasiSertifikatPelajar />} />
          <Route path="notifikasi" element={<Notifikasi />} />
          <Route path="cari" element={<Pencarian />} />
          <Route path="profil" element={<Profil />} />
          <Route path="profil/password" element={<UbahPassword />} />
          <Route path="bantuan" element={<Bantuan />} />
          <Route path="tentang" element={<TentangKami />} />
        </Route>

        {/* 5. Grouping Halaman Admin (Protected) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="kelola-pengguna" element={<KelolaPengguna />} />
          <Route path="kelola-kelas" element={<KelolaKelas />} />
          <Route path="kelola-mata-kuliah" element={<KelolaKursus />} />
          <Route
            path="kelola-jadwal-perkuliahan"
            element={<KelolaJadwalKursus />}
          />
          <Route
            path="kelola-materi-perkuliahan"
            element={<KelolaMateriKursus />}
          />
          <Route
            path="kelola-materi-perkuliahan/:id"
            element={<DetailKelasDummy title="Kelola Materi Kursus" backTo="/admin/kelola-materi-perkuliahan" />}
          />
          <Route
            path="kelola-materi-perkuliahan/:id/kelas/:kelasId"
            element={<DetailMateriDummy />}
          />
          <Route path="forum-diskusi" element={<ForumDiskusi />} />
          <Route 
            path="forum-diskusi/:id" 
            element={<DetailKelasDummy title="Forum Diskusi" backTo="/admin/forum-diskusi" />} 
          />
          <Route
            path="forum-diskusi/:id/kelas/:kelasId"
            element={<DetailForumDiskusiDummy />}
          />
          <Route path="kelola-sertifikat" element={<KelolaSertifikat />} />
          <Route path="kelola-evaluasi" element={<KelolaEvaluasi />} />
          <Route path="verifikasi-dosen" element={<VerifikasiPengajar />} />
          <Route path="profil" element={<ProfilAdmin />} />
        </Route>

        {/* Catch All - Jika user nyasar ke URL yang tidak ada */}
        <Route path="*" element={<Navigate to="/login-admin" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
