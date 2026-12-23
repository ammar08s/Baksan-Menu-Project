import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminTab } from "@/features/admin/admin.types";
import AdminBranchesTab from "@/features/admin/components/branches/AdminBranchesTab";
import AdminCategoriesTab from "@/features/admin/components/categories/AdminCategoriesTab";
import AdminHeader from "@/features/admin/components/AdminHeader";
import AdminProductsTab from "@/features/admin/components/products/AdminProductsTab";
import { useAuth } from "@/features/auth/AuthContext";
import LogoutConfirmModal from "@/features/owner/components/LogoutConfirmModal";

export default function AdminPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("branches");
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleConfirmLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      setIsLogoutOpen(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-warm-ivory text-cocoa">
      <AdminHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        userEmail={user?.email}
        onLogoutClick={() => setIsLogoutOpen(true)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === "branches" && <AdminBranchesTab />}
        {activeTab === "categories" && <AdminCategoriesTab />}
        {activeTab === "products" && <AdminProductsTab />}

        {activeTab === "branch-menus" && (
          <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
            <CardContent className="p-8 text-center">
              <p className="m-0 font-serif text-lg font-semibold text-cocoa">
                Bu sekme sıradaki adımda eklenecek
              </p>
              <p className="m-0 mt-1 text-xs text-cocoa/70">
                Önce Şubeler sekmesinin API bağlantısını tamamlayalım.
              </p>
            </CardContent>
          </Card>
        )}
      </main>

      <LogoutConfirmModal
        open={isLogoutOpen}
        isLoggingOut={isLoggingOut}
        onCancel={() => setIsLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
