import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import ProtectedRoute from "./components/routes/ProtectedRoute";
import { NotificationProvider } from "./context/NotificationContext";
import AuthLayout from "./layouts/auth/AuthLayout";
import DashboardShell from "./layouts/mahasiswa/DashboardShell";
import LoginForm from "./components/auth/LoginForm";
import AuthCallback from "./pages/auth/AuthCallback";
import SsoCallback from "./pages/auth/SsoCallback";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import MahasiswaDashboard from "./pages/mahasiswa/Dashboard";
import DaftarKursus from "./pages/mahasiswa/DaftarKursus";
import DetailKursus from "./pages/mahasiswa/DetailKursus";
import Materi from "./pages/mahasiswa/Materi";
import JadwalKelas from "./pages/mahasiswa/JadwalKelas";
import DetailSesi from "./pages/mahasiswa/DetailSesi";
import TugasKuis from "./pages/mahasiswa/TugasKuis";
import ForumDiskusi from "./pages/mahasiswa/ForumDiskusi";
import Evaluasi from "./pages/mahasiswa/Evaluasi";
import LihatNilai from "./pages/mahasiswa/LihatNilai";
import ProgresBelajar from "./pages/mahasiswa/ProgresBelajar";
import DetailProgres from "./pages/mahasiswa/DetailProgres";
import Sertifikat from "./pages/mahasiswa/Sertifikat";
import VerifikasiSertifikat from "./pages/mahasiswa/VerifikasiSertifikat";
import Notifikasi from "./pages/mahasiswa/Notifikasi";
import Pencarian from "./pages/mahasiswa/Pencarian";
import Profil from "./pages/mahasiswa/Profil";
import UbahPassword from "./pages/mahasiswa/UbahPassword";
import Bantuan from "./pages/mahasiswa/Bantuan";
import TentangKami from "./pages/mahasiswa/TentangKami";

function App() {
  return (
    <NotificationProvider>
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login-pelajar" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/login-pelajar" element={<LoginForm role="mahasiswa" />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/sso/callback" element={<SsoCallback />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        <Route
          path="/mahasiswa"
          element={
            <ProtectedRoute allowedRole="mahasiswa">
              <DashboardShell />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<MahasiswaDashboard />} />
          <Route path="kursus" element={<DaftarKursus />} />
          <Route path="kursus/:idJadwal" element={<DetailKursus />} />
          <Route path="materi" element={<Materi />} />
          <Route path="jadwal" element={<JadwalKelas />} />
          <Route path="sesi/:idSesi" element={<DetailSesi />} />
          <Route path="tugas" element={<TugasKuis />} />
          <Route path="forum" element={<ForumDiskusi />} />
          <Route path="forum/:idSesi" element={<ForumDiskusi />} />
          <Route path="evaluasi" element={<Evaluasi />} />
          <Route path="evaluasi/:idJadwal" element={<Evaluasi />} />
          <Route path="nilai" element={<LihatNilai />} />
          <Route path="progres" element={<ProgresBelajar />} />
          <Route path="progres/:idJadwal" element={<DetailProgres />} />
          <Route path="sertifikat" element={<Sertifikat />} />
          <Route path="sertifikat/verifikasi" element={<VerifikasiSertifikat />} />
          <Route path="notifikasi" element={<Notifikasi />} />
          <Route path="cari" element={<Pencarian />} />
          <Route path="profil" element={<Profil />} />
          <Route path="profil/password" element={<UbahPassword />} />
          <Route path="bantuan" element={<Bantuan />} />
          <Route path="tentang" element={<TentangKami />} />
        </Route>

        <Route path="*" element={<Navigate to="/login-pelajar" replace />} />
      </Routes>
    </Router>
    </NotificationProvider>
  );
}

export default App;
