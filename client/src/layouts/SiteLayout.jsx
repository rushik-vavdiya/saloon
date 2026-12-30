import { Outlet } from "react-router-dom";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import ScrollToTop from "../components/layout/ScrollToTop.jsx";
import AuthModal from "../components/auth/AuthModal.jsx";
import Button from "../components/common/Button.jsx";
import { PageLoader } from "../components/Spinner.jsx";
import { useCatalog } from "../context/CatalogContext.js";

const SiteLayout = () => {
  const { loaded, error, reload } = useCatalog();
  if (!loaded) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        {error ? (
          <>
            <h1 className="font-display text-3xl font-semibold">We could not load the salon</h1>
            <p className="mt-3 text-sm text-muted">{error}</p>
            <Button className="mt-6" onClick={reload}>
              Try again
            </Button>
          </>
        ) : (
          <PageLoader />
        )}
        <AuthModal />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
};

export default SiteLayout;
