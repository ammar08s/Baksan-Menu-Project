import { QrCode } from "lucide-react";
import MenuHeader from "../features/menu/components/MenuHeader";
import MenuStatusCard from "../features/menu/components/MenuStatusCard";

export default function PastryNotFound() {
  return (
    <main id="menu-top" className="flex min-h-screen flex-col bg-warm-ivory text-cocoa">
      <MenuHeader />

      <div className="flex-1">
        <MenuStatusCard
          eyebrow="BAKSAN DİJİTAL MENÜ"
          title="Şube menüsü seçilmedi"
          description="Menüyü görüntülemek için şubedeki QR kodu okutun veya geçerli bir şube bağlantısı açın."
          icon={<QrCode className="size-5" />}
        />
      </div>

      <footer className="border-t border-warm-border px-4 py-6 text-center font-serif text-sm text-cocoa/70">
        Afiyet olsun{" "}
        <span className="text-baksan-red" aria-hidden="true">
          ♥
        </span>
      </footer>
    </main>
  );
}
