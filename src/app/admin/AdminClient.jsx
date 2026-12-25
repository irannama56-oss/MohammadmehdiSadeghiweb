"use client";

import dynamic from "next/dynamic";
import { BrowserRouter } from "react-router-dom";

const AdminApp = dynamic(() => import("../../Page/Admin/AdminApp"), {
  ssr: false,
  loading: () => (
    <div
      className="flex items-center justify-center bg-[#0F172B]"
      style={{ minHeight: "100vh" }}
    >
      <span className="text-[#615FFF] text-[12px] font-mono animate-pulse">
        loading admin…
      </span>
    </div>
  ),
});

export default function AdminClient() {
  return (
    <BrowserRouter basename="/admin">
      <AdminApp />
    </BrowserRouter>
  );
}
