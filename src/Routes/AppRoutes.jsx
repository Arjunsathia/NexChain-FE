import { Routes, Route, Navigate } from "react-router-dom";
import { Suspense } from "react";
import { lazyRetry } from "@/utils/lazyRetry";
import ProtectedRoute from "./ProtectedRoute";
import AuthRoute from "./AuthRoute";
import PublicRoute from "./PublicRoute";
import AdminRoute from "./AdminRoute";

const MainLayout = lazyRetry(() => import("@/Components/layout/MainLayout"));
const PublicLayout = lazyRetry(() => import("@/Components/layout/PublicLayout"));
const AnimatedLayout = lazyRetry(() => import("@/Components/layout/AnimatedLayout"));
// Every page is its own chunk, so the landing page doesn't download the dashboard
const Dashboard = lazyRetry(() => import("@/Pages/Dashboard"));
const CryptoList = lazyRetry(() => import("@/Pages/CryptoList"));
const PortfolioPage = lazyRetry(() => import("@/Pages/PortfolioPage"));
const Watchlist = lazyRetry(() => import("@/Pages/Watchlist"));
const LearningHub = lazyRetry(() => import("@/Pages/LearningHub"));
const LearnArticle = lazyRetry(() => import("@/Pages/LearnArticle"));
const NewsPage = lazyRetry(() => import("@/Pages/NewsPage"));
const Landing = lazyRetry(() => import("@/Pages/Landing"));
const AuthPages = lazyRetry(() => import("@/Pages/AuthPage"));
const ResetPassword = lazyRetry(() => import("@/Pages/ResetPassword"));
const NotFound = lazyRetry(() => import("@/Pages/NotFound"));

const CoinDetailsPage = lazyRetry(
  () => import("@/Pages/CoinDetails/CoinDetailsPage"),
);
const CoinPageOutlet = lazyRetry(() => import("@/Pages/CoinDetails/CoinPageOutlet"));
const User = lazyRetry(() => import("@/Pages/UserProfile/User"));
const UserDashboard = lazyRetry(() => import("@/Pages/UserProfile/UserDashboard"));
const UserSettings = lazyRetry(() => import("@/Pages/UserProfile/Settings"));
const UserSupport = lazyRetry(() => import("@/Pages/UserProfile/Support"));


const Admin = lazyRetry(() => import("@/Pages/Admin/Admin"));
const AdminDashboard = lazyRetry(() => import("@/Pages/Admin/Dashboard"));
const Users = lazyRetry(() => import("@/Pages/Admin/Users"));
const AdminCryptocurrencies = lazyRetry(
  () => import("@/Pages/Admin/Cryptocurrencies"),
);

const AdminFeedback = lazyRetry(() => import("@/Pages/Admin/Feedback"));
const AdminSettings = lazyRetry(() => import("@/Pages/Admin/Settings"));


const PageLoader = () => (
  <div role="status" className="flex min-h-[60vh] items-center justify-center">
    <div className="size-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" aria-hidden="true" />
    <span className="sr-only">Loading page</span>
  </div>
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Animated Layout Group (Persistent Background) */}
        <Route element={<AnimatedLayout />}>
          <Route element={<PublicRoute />}>
            <Route path="/" index element={<Landing />} />
          </Route>
          <Route element={<AuthRoute />}>
            <Route path="/auth" element={<AuthPages />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>
        </Route>

        {/* Other Public Pages */}
        <Route element={<PublicRoute />}>
          <Route element={<PublicLayout />}>
            <Route path="/public-learning" element={<LearningHub />} />
            <Route path="/public-learning/:slug" element={<LearnArticle />} />
            <Route path="/login" element={<Navigate to="/auth" replace />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/cryptolist" element={<CryptoList />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/learning" element={<LearningHub />} />
            <Route path="/learning/:slug" element={<LearnArticle />} />
            <Route path="/news" element={<NewsPage />} />

            <Route path="/coin" element={<CoinPageOutlet />}>
              <Route index element={<Navigate to="/cryptolist" replace />} />
              <Route
                path="coin-details/:coinId"
                element={<CoinDetailsPage />}
              />
            </Route>
            <Route element={<User />}>
              <Route path="/user-profile/:userId" element={<UserDashboard />} />
              <Route path="/user/settings" element={<UserSettings />} />
              <Route path="/user/support" element={<UserSupport />} />

              {/* Market insights moved into Markets */}
              <Route path="/user/insights" element={<Navigate to="/cryptolist?view=insights" replace />} />
            </Route>
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<Admin />}>
                <Route index element={<AdminDashboard />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="users" element={<Users />} />
                <Route
                  path="cryptocurrencies"
                  element={<AdminCryptocurrencies />}
                />
                <Route path="feedback" element={<AdminFeedback />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
