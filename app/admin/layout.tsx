import "@/styles/base.css";
import "@/styles/admin.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Poet Admin | Poetry Blog",
  description: "Manage your poetry blog",
  robots: "noindex, nofollow",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
