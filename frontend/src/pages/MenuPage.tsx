// API Imports
import axios from "axios";
import { api } from "../lib/api";
// Component Imports
import CategoryNav from "../features/menu/components/CategoryNav";
import MenuHeader from "../features/menu/components/MenuHeader";
import MenuSection from "../features/menu/components/MenuSection";
// React Imports
import { useState, useMemo, useEffect } from "react";
import { useParams } from "react-router";
// Helper Imports
import { getCategoryProducts } from "../features/menu/helpers/categoryProducts";
import { extractCategoriesFromProducts } from "../features/menu/helpers/extractCategories";
import type { Product, PublicMenuResponse } from "@/data/menu.types";
import MenuLoadingSkeleton from "@/features/menu/components/MenuLoadingSkeleton";
import MenuStatusCard from "@/features/menu/components/MenuStatusCard";
import { ExclamationMark, EyeDashed, QuestionMark } from "lucide-react";

type MenuStatus = "loading" | "success" | "not-found" | "error";


export default function MenuPage() {
  const { publicId } = useParams<{ publicId: string | undefined}>();

  // useState Hooks
  const [products, setProducts] = useState<Product[]>([])
  const [status, setStatus] = useState<MenuStatus>("loading")
  const [retryCount, setRetryCount] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  // useMemo Hooks
  const orderedCategories = useMemo(() => extractCategoriesFromProducts(products), [products])
  const visibleCategories = useMemo(() => {
    if (selectedCategory === null) return orderedCategories;
    const matched = orderedCategories.find(
      (category) => category.id === selectedCategory,
    );

    return matched ? [matched] : [];
  }, [selectedCategory, orderedCategories]);

  // useEffect Hooks
  useEffect(() => {
    if (!publicId) {
      return;
    }

    const controller = new AbortController();
    async function loadMenu(targetPublicId: string) {
      try {
        const res = await api.get<PublicMenuResponse>(
          `/menu/${encodeURIComponent(targetPublicId)}`,
          { signal: controller.signal },
        );
        setSelectedCategory(null);
        setProducts(res.data.products);
        setStatus("success");
      } catch (err) {
        if (axios.isCancel(err)) return;
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setStatus("not-found");
          return;
        }
        setStatus("error");
      }
    }

    loadMenu(publicId);
    return () => controller.abort();
  }, [publicId, retryCount]);

  const effectiveStatus = !publicId ? "not-found" : status;

  if (effectiveStatus === "loading") {
    return <MenuLoadingSkeleton />;
  }

  if (effectiveStatus === "not-found") {
    return (
      <main id="menu-top" className="min-h-screen bg-warm-ivory text-cocoa">
        <MenuHeader />
        <MenuStatusCard 
          eyebrow="BAKSAN DİJİTAL MENÜ"
          title="Menü Bulunmadı"
          description="Bu bağlantı geçersiz veya menü kaldırılmış olabilir."
          icon={<QuestionMark className="size-5"/>}
        />
        <footer className="border-t border-warm-border px-4 py-6 text-center font-serif text-sm text-cocoa/70">
          Afiyet olsun{" "}
          <span className="text-baksan-red" aria-hidden="true">
            ♥
          </span>
        </footer>
      </main>
    )
  }

  if (effectiveStatus === "error"){
    return (
      <main id="menu-top" className="min-h-screen bg-warm-ivory text-cocoa">
        <MenuHeader />
        <MenuStatusCard 
          eyebrow="BAKSAN DİJİTAL MENÜ"
          title="Menü yüklenemedi"
          description="Bir hata oluştu. Lütfen tekrar deneyin."
          icon={<ExclamationMark className="size-5"/>}
          actionLabel="Tekrar dene"
          onAction={() => {
            setStatus("loading");
            setRetryCount((c) => c + 1);
          }}/>
        <footer className="border-t border-warm-border px-4 py-6 text-center font-serif text-sm text-cocoa/70">
          Afiyet olsun{" "}
          <span className="text-baksan-red" aria-hidden="true">
            ♥
          </span>
        </footer>
      </main>
    )
  }

  if (products.length === 0){
    return (
      <main id="menu-top" className="min-h-screen bg-warm-ivory text-cocoa">
        <MenuHeader />
        <CategoryNav
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          categories={orderedCategories}
        />
        <MenuStatusCard 
          eyebrow="BAKSAN DİJİTAL MENÜ"
          title="Menüde henüz ürün yok"
          description="Bu menüye yakında ürünler eklenecek"
          icon={<EyeDashed className="size-5"/>}/>
        <footer className="border-t border-warm-border px-4 py-6 text-center font-serif text-sm text-cocoa/70">
          Afiyet olsun{" "}
          <span className="text-baksan-red" aria-hidden="true">
            ♥
          </span>
        </footer>
      </main>
    )
  }

  return (
    <main id="menu-top" className="min-h-screen bg-warm-ivory text-cocoa">
      <MenuHeader />
      <CategoryNav
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        categories={orderedCategories}
      />

      <div className="mx-auto max-w-3xl px-4 pb-12 pt-8 sm:px-6">
        {visibleCategories.map((category) => {
          return (
            <MenuSection
              key={category.id}
              category={category}
              products={getCategoryProducts(products, category)}
            />
          );
        })}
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
