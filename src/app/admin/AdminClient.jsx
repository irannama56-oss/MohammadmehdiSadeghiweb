"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { BrowserRouter, Route, Routes } from "react-router-dom";

function AdminLoading() {
  return (
    <div
      className="flex items-center justify-center bg-[#0F172B]"
      style={{ minHeight: "100vh" }}
    >
      <span className="text-[#615FFF] text-[12px] font-mono animate-pulse">
        loading admin…
      </span>
    </div>
  );
}

const AdminApp = dynamic(() => import("../../Page/Admin/AdminApp"), {
  ssr: false,
  loading: AdminLoading,
});

export default function AdminClient() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <AdminLoading />;

  /* No basename: internal Admin links/redirects already use absolute /admin/... paths. */
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="*" element={<AdminApp />} />
      </Routes>
    </BrowserRouter>
  );
}
