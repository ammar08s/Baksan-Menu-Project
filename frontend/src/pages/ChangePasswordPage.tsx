import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/features/auth/AuthContext";
import { getPostLoginPath } from "@/features/login/postLoginPath";
import { api } from "@/lib/api";
import axios from "axios";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";

export default function ChangePasswordPage() {
  const { user, isLoading, markPasswordChanged } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  const isBusy = isLoading || isSubmitting;
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if(isBusy) return

    setError(null)
    setIsSubmitting(true)

    if (user?.mustChangePassword === false && currentPassword.length < 8){
      setError("Şifreniz hatalıdır.")
      setIsSubmitting(false)
      return
    }

    if(newPassword.length < 8){
      setError("Yeni şifreniz en az 8 karakter olmalıdır.")
      setIsSubmitting(false)
      return
    }

    if (newPassword !== confirmPassword){
      setError("Yeni şifrenizi doğru tekrar ettiğinizden emin olunuz.")
      setIsSubmitting(false)
    } 
    else {
      try {
        await api.post("/auth/change-password", {currentPassword, newPassword})
        markPasswordChanged()
        if (user){
          navigate(getPostLoginPath({...user, mustChangePassword: false}), {replace: true})
        }
      } 
      catch (err) {
        if (axios.isAxiosError(err)) {
          const status = err.response?.status
          if (status === 400) {
            setError("Mevcut şifre hatalı veya yeni şifre en az 8 karakter olmalıdır.")
          } else {
            setError("Lütfen tekrar deneyin.")
          }
        } else {
          setError("Lütfen tekrar deneyin.")
        }
      } 
      finally {
        setIsSubmitting(false)
      }
    }
  }
  

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-warm-ivory px-4 py-10 text-cocoa">
      <div className="w-full max-w-sm">
        {/* Brand mark matching LoginPage & MenuHeader */}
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
                Şifre değiştir
              </h1>
              <p className="m-0 mt-1.5 text-xs leading-relaxed text-cocoa/70">
                Devam etmek için yeni bir şifre belirleyin.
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
                  htmlFor="currentPassword"
                  className="block text-xs font-medium text-cocoa"
                >
                  Mevcut şifre
                </label>
                <input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="newPassword"
                  className="block text-xs font-medium text-cocoa"
                >
                  Yeni şifre
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={256}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="En az 8 karakter"
                  className="h-11 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-medium text-cocoa"
                >
                  Yeni şifre (tekrar)
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={256}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Yeni şifrenizi tekrar girin"
                  className="h-11 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>

              <Button
                type="submit"
                disabled={isBusy}
                aria-busy={isBusy}
                className="mt-2 h-11 w-full cursor-pointer rounded-full bg-baksan-red text-sm font-medium text-white hover:bg-baksan-red-pressed"
              >
                 {isBusy ? (
                  <span 
                    className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    aria-hidden="true"
                  />
                ) : (
                  "Şifreyi güncelle"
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
