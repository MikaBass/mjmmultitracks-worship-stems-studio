import { createFileRoute } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth";
import { AdminLayout } from "@/components/AdminLayout";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Painel Admin — MJM Music" }] }),
  component: AdminWrapper,
});

function AdminWrapper() {
  return (
    <AuthProvider>
      <AdminLayout />
      <Toaster />
    </AuthProvider>
  );
}
