import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { AuthProvider } from "@/lib/authContext";
import { SocketProvider } from "@/lib/socketContext";
import { ToastProvider } from "@/components/Toast";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { IntroSequence } from "@/components/IntroSequence";
import { PageTransition } from "@/components/Motion";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { ForgotPasswordPage } from "@/pages/ForgotPasswordPage";
import { ResetPasswordPage } from "@/pages/ResetPasswordPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { OnboardingConnectPage } from "@/pages/OnboardingConnectPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { UsersPage } from "@/pages/UsersPage";
import { UserDashboardPage } from "@/pages/UserDashboardPage";
import { DeveloperProfilePage } from "@/pages/DeveloperProfilePage";
import { RoomsPage } from "@/pages/RoomsPage";
import { RoomDetailPage } from "@/pages/RoomDetailPage";
import { JoinRoomPage } from "@/pages/JoinRoomPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/onboarding/connect" element={<OnboardingConnectPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:id" element={<UserDashboardPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/rooms/join/:inviteCode" element={<JoinRoomPage />} />
          <Route path="/rooms/:id" element={<RoomDetailPage />} />
          <Route path="/u/:username" element={<DeveloperProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <BrowserRouter>
          <AuthProvider>
            <SocketProvider>
              <ToastProvider>
                <IntroSequence />
                <div className="flex min-h-screen flex-col pb-20 sm:pb-0">
                  <NavBar />
                  <div className="flex-1">
                    <AnimatedRoutes />
                  </div>
                  <Footer />
                </div>
              </ToastProvider>
            </SocketProvider>
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </MotionConfig>
  );
}

export default App;
