import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OwnerBranch } from "../owner.types";

type OwnerHeaderProps = {
  branch: OwnerBranch | null;
  userEmail?: string;
  onLogoutClick: () => void;
};

export default function OwnerHeader({
  branch,
  userEmail,
  onLogoutClick,
}: OwnerHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-warm-border bg-menu-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            className="grid size-9 place-items-center rounded-full border border-baksan-gold bg-warm-ivory font-serif text-xl text-baksan-red"
            aria-hidden="true"
          >
            B
          </span>
          <div>
            <p className="m-0 text-[9px] font-bold tracking-[0.16em] text-baksan-gold uppercase">
              ŞUBE MENÜSÜ YÖNETİMİ
            </p>
            <h1 className="m-0 font-serif text-xl font-semibold leading-tight text-cocoa">
              {branch?.name ?? "Şube Menüsü"}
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
    </header>
  );
}
