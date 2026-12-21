import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-warm-ivory px-4 py-10 text-cocoa">
      <div className="w-full max-w-sm">
        {/* Brand mark matching MenuHeader */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div
            className="grid size-11 place-items-center rounded-full border border-baksan-gold bg-menu-card font-serif text-2xl text-baksan-red"
            aria-hidden="true"
          >
            B
          </div>
          <p className="m-0 mt-3 text-[10px] font-bold tracking-[0.16em] text-baksan-gold uppercase">
            BAKSAN YÖNETİM PANELİ
          </p>
        </div>

        <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
          <CardContent className="p-6 sm:p-7">
            <div className="text-center">
              <h1 className="m-0 font-serif text-2xl font-semibold tracking-tight text-cocoa">
                Giriş yap
              </h1>
              <p className="m-0 mt-1.5 text-xs leading-relaxed text-cocoa/70">
                Şube veya merkez yönetim hesabınızla devam edin.
              </p>
            </div>

            {/* Wire your API error message banner here later (role="alert") */}

            <form className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-cocoa"
                >
                  E-posta
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="ornek@baksan.com"
                  className="h-11 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-cocoa"
                >
                  Şifre
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>

              <Button
                type="submit"
                className="mt-2 h-11 w-full cursor-pointer rounded-full bg-baksan-red text-sm font-medium text-white hover:bg-baksan-red-pressed"
              >
                Giriş yap
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="m-0 mt-6 text-center font-serif text-xs text-cocoa/60">
          Baksan Dijital Menü Sistemi
        </p>
      </div>
    </main>
  );
}
