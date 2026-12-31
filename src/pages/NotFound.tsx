import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { BrandMark } from "@/components/BrandLogo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050608] px-4 text-white">
      <div className="text-center">
        <BrandMark className="mx-auto mb-6 h-14 w-14" />
        <h1 className="text-7xl font-bold text-crimson-500">404</h1>
        <p className="mb-6 mt-2 text-lg text-white/60">This page doesn't exist.</p>
        <a
          href="/"
          className="inline-flex h-11 items-center rounded-xl bg-crimson-100 px-6 text-sm font-bold uppercase tracking-wide text-black transition hover:bg-white"
        >
          Back to home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
