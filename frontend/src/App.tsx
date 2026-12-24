import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Loader2 } from "lucide-react";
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
import { NotFoundPage } from "@/pages/NotFoundPage";

const DashboardPage = lazy(() => import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const OnboardingConnectPage = lazy(() => import("@/pages/OnboardingConnectPage").then((m) => ({ default: m.OnboardingConnectPage })));
const SettingsPage = lazy(() => import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const UsersPage = lazy(() => import("@/pages/UsersPage").then((m) => ({ default: m.UsersPage })));
const UserDashboardPage = lazy(() => import("@/pages/UserDashboardPage").then((m) => ({ default: m.UserDashboardPage })));
const DeveloperProfilePage = lazy(() => import("@/pages/DeveloperProfilePage").then((m) => ({ default: m.DeveloperProfilePage })));
const RoomsPage = lazy(() => import("@/pages/RoomsPage").then((m) => ({ default: m.RoomsPage })));
const RoomDetailPage = lazy(() => import("@/pages/RoomDetailPage").then((m) => ({ default: m.RoomDetailPage })));
const JoinRoomPage = lazy(() => import("@/pages/JoinRoomPage").then((m) => ({ default: m.JoinRoomPage })));

function RouteFallback() {
  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
      <Loader2 className="animate-spin text-muted" />
    </main>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Suspense fallback={<RouteFallback />}>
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
        </Suspense>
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
