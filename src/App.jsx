import { useState, useEffect, Suspense } from "react";
import { lazyRetry } from "@/utils/lazyRetry";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./Routes/AppRoutes";
import { Provider, useSelector } from "react-redux";
import { store } from "./redux/store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SessionManager from "./Components/Common/SessionManager";
// Loaded after first paint: neither is needed to render the first page
const Admin2FAModal = lazyRetry(() => import("./Components/Admin/Security/Admin2FAModal"));
const FirstVisitSplash = lazyRetry(() => import("./Components/Common/FirstVisitSplash"));
// Live order/balance updates: only signed-in users need it, so anonymous visitors
// (landing, sign in) never download or run it
const SocketManager = lazyRetry(() => import("./Components/Common/SocketManager"));

function LiveUpdates() {
  const signedIn = useSelector((state) => state.user.status === "authenticated");
  return signedIn ? <Suspense fallback={null}><SocketManager /></Suspense> : null;
}
import { initTheme } from "@/utils/theme-manager";

initTheme();

function App() {
  const [isLoading, setIsLoading] = useState(() => {
    return !sessionStorage.getItem("hasVisited");
  });

  useEffect(() => {
    if (isLoading) {
      setIsLoading(false);
      sessionStorage.setItem("hasVisited", "true");
    }
  }, [isLoading]);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            gcTime: 1000 * 60 * 10,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <SessionManager />
        <LiveUpdates />
        <Suspense fallback={null}>
          <Admin2FAModal />
          <FirstVisitSplash show={isLoading} />
        </Suspense>
        <BrowserRouter>
          <div className="min-h-screen bg-background text-foreground">
            <AppRoutes />
          </div>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
