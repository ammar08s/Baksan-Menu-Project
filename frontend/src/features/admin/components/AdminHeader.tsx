import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminTab } from "../admin.types";

const ADMIN_TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "branches", label: "Şubeler" },
  { id: "categories", label: "Kategoriler" },
  { id: "products", label: "Ürünler" },
  { id: "branch-menus", label: "Şube Menüleri" },
];

type AdminHeaderProps = {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  userEmail?: string;
  onLogoutClick: () => void;
};

export default function AdminHeader({
  activeTab,
  onSelectTab,
  userEmail,
  onLogoutClick,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-warm-border bg-menu-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            className="grid size-9 place-items-center rounded-full border border-baksan-gold bg-warm-ivory font-serif text-xl text-baksan-red"
            aria-hidden="true"
          >
            B
          </span>
          <div>
            <p className="m-0 text-[9px] font-bold tracking-[0.16em] text-baksan-gold uppercase">
              MERKEZ YÖNETİMİ
            </p>
            <h1 className="m-0 font-serif text-xl font-semibold leading-tight text-cocoa">
              Yönetim Paneli
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {userEmail && (
            <span className="hidden text-xs text-cocoa/70 sm:inline">
              {userEmail}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={onLogoutClick}
            className="h-9 cursor-pointer gap-1.5 rounded-full border-baksan-red/30 bg-baksan-red/5 px-3.5 text-xs font-medium text-baksan-red transition-colors hover:bg-baksan-red hover:text-white"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Çıkış yap
          </Button>
        </div>
      </div>

      {/* Tab navigation */}
      <nav
        aria-label="Yönetim paneli sekmeleri"
        className="border-t border-warm-border/70 bg-warm-ivory/60"
      >
        <div
          role="tablist"
          className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6"
        >
          {ADMIN_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                variant={isActive ? "default" : "outline"}
                onClick={() => onSelectTab(tab.id)}
                className={`h-9 shrink-0 cursor-pointer rounded-full px-4 text-xs font-medium ${
                  isActive
                    ? "bg-baksan-red text-white hover:bg-baksan-red-pressed"
                    : "border-warm-border bg-menu-card text-cocoa hover:bg-warm-border/40"
                }`}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
