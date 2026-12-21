import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/features/auth/AuthContext";
import { getPostLoginPath } from "@/features/login/postLoginPath";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate } from "react-router";

export default function LoginPage() {
  const { isLoading, user, login } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-warm-ivory">
        <span className="size-6 animate-spin rounded-full border-2 border-baksan-red/30 border-t-baksan-red" />
      </main>
    );
  }

  if (user){
    return <Navigate to={getPostLoginPath(user)} replace/>
  }

  const isBusy = isLoading || isSubmitting;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isBusy) return;

    setError(null)
    setIsSubmitting(true)
    try {
      await login(email, password)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status
        if (status === 401) {
          setError("E-posta veya şifre hatalı.")
        } else if (status === 400) {
          setError("E-posta ve şifre gereklidir.")
        } else {
          setError("Giriş yapılırken bir hata oluştu. Lütfen tekrar deneyin.")
        }
      } else {
        setError("Giriş yapılırken bir hata oluştu. Lütfen tekrar deneyin.")
      }
    }
    finally {
      setIsSubmitting(false)
    }
  }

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
            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-baksan-red/30 bg-baksan-red/10 px-3.5 py-2.5 text-xs text-baksan-red"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 pr-11 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                    aria-pressed={showPassword}
                    className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-cocoa/60 transition-colors hover:bg-warm-ivory hover:text-cocoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isBusy}
                aria-busy={isBusy}
                className="mt-2 h-11 w-full cursor-pointer rounded-full bg-baksan-red text-sm font-medium text-white hover:bg-baksan-red-pressed disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isBusy ? (
                  <span 
                    className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    aria-hidden="true"
                  />
                ) : (
                  "Giriş yap"
                )}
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
