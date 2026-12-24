import { useState } from "react";
import type { AdminTab } from "@/features/admin/admin.types";
import AdminBranchesTab from "@/features/admin/components/branches/AdminBranchesTab";
import AdminBranchMenusTab from "@/features/admin/components/branch-menus/AdminBranchMenusTab";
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
        {activeTab === "branch-menus" && <AdminBranchMenusTab />}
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
