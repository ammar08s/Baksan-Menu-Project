import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Copy, ExternalLink, PowerOff, UserPlus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminBranch } from "../../admin.types";

interface AdminBranchCardProps {
  branch: AdminBranch;
  onRequestDeactivate: (branch: AdminBranch) => void;
  onCreateOwner: (
    branchId: string,
    email: string,
  ) => Promise<{ temporaryPassword: string }>;
}

export function AdminBranchCard({ branch, onCreateOwner, onRequestDeactivate}: AdminBranchCardProps) {
  const [ownerEmail, setOwnerEmail] = useState("")
  const [ownerSubmitting, setOwnerSubmitting] = useState(false)
  const [ownerError, setOwnerError] = useState<string | null>(null)
  const [temporaryPassword, setTemporaryPassword] = useState<string |null>(null)
  const [copied, setCopied] = useState(false)

  const copyTimoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimoutRef.current !== null) {
        window.clearTimeout(copyTimoutRef.current)
      }
    }
  }, [])

  const isActive = branch.deactivatedAt === null
  const ownerEmailId = `owner-email-${branch.id}`

  async function handleOwnerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedEmail = ownerEmail.trim()
    if (!trimmedEmail) return

    setOwnerSubmitting(true)
    setOwnerError(null)

    try {
      const result = await onCreateOwner(branch.id, trimmedEmail)
      setTemporaryPassword(result.temporaryPassword)
      setCopied(false)
      setOwnerEmail("")
    } catch (err) {
      setOwnerError(err instanceof Error ? err.message : "Şube sahibi hesabı oluşturulmadı.")
    } finally {
      setOwnerSubmitting(false)
    }
  }

  async function handleCopyPassword() {
    if (!temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(temporaryPassword);
      setCopied(true)
      if (copyTimoutRef.current !== null) {
        window.clearTimeout(copyTimoutRef.current)
      }
      copyTimoutRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      setOwnerError("Geçici şifre panoya kopyalanamadı.")
    }
  }

  return (
    <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
      <CardContent className="p-5">
        {/* Branch header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="m-0 font-serif text-lg font-semibold text-cocoa">
                {branch.name}
              </h3>
              {isActive ? (
                <Badge className="border-0 bg-pistachio/15 px-2.5 py-0.5 text-[11px] font-medium text-pistachio hover:bg-pistachio/15">
                  Aktif
                </Badge>
              ) : (
                <Badge className="border-0 bg-warm-border/70 px-2.5 py-0.5 text-[11px] font-medium text-cocoa/75 hover:bg-warm-border/70">
                  Pasif
                </Badge>
              )}
            </div>

            <p className="m-0 mt-1 text-xs text-cocoa/65">
              Genel Kimlik:{" "}
              <code className="rounded bg-warm-ivory px-1.5 py-0.5 text-[11px] text-cocoa">
                {branch.publicId}
              </code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/menu/${encodeURIComponent(branch.publicId)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-warm-border bg-warm-ivory/60 px-3.5 text-xs font-medium text-cocoa no-underline transition-colors hover:bg-warm-border/40"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Menüyü aç
            </a>

            {isActive && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onRequestDeactivate(branch)}
                className="h-9 cursor-pointer gap-1.5 rounded-full border-baksan-red/30 px-3.5 text-xs font-medium text-baksan-red hover:bg-baksan-red/10"
              >
                <PowerOff className="size-3.5" aria-hidden="true" />
                Pasifleştir
              </Button>
            )}
          </div>
        </div>

        {/* Branch users list (preserved for deactivated branches too) */}
        <div className="mt-4 border-t border-warm-border/70 pt-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <p className="m-0 flex items-center gap-1.5 text-xs font-medium text-cocoa">
              <Users className="size-3.5 text-baksan-gold" aria-hidden="true" />
              Şube Kullanıcıları
            </p>
            <span className="text-[11px] text-cocoa/60">
              {branch.users.length} hesap
            </span>
          </div>

          {branch.users.length === 0 ? (
            <p className="m-0 rounded-xl border border-dashed border-warm-border bg-warm-ivory/35 px-3.5 py-2.5 text-xs text-cocoa/60">
              Bu şubeye atanmış kullanıcı yok.
            </p>
          ) : (
            <ul className="m-0 list-none space-y-2 p-0">
              {branch.users.map((branchUser) => (
                <li
                  key={branchUser.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warm-border/70 bg-warm-ivory/40 px-3.5 py-2"
                >
                  <span className="text-xs font-medium text-cocoa">
                    {branchUser.email}
                  </span>
                  {branchUser.mustChangePassword && (
                    <Badge className="border-0 bg-baksan-gold/15 px-2 py-0.5 text-[10px] font-medium text-cocoa/80 hover:bg-baksan-gold/15">
                      Şifre değişikliği bekleniyor
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Create branch owner form (only for active branches) */}
        {isActive && (
          <div className="mt-4 border-t border-warm-border/70 pt-4">
            <p className="m-0 mb-2.5 flex items-center gap-1.5 text-xs font-medium text-cocoa">
              <UserPlus
                className="size-3.5 text-baksan-gold"
                aria-hidden="true"
              />
              Şube Sahibi Hesabı Oluştur
            </p>

            <form
              onSubmit={handleOwnerSubmit}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1">
                <label htmlFor={ownerEmailId} className="sr-only">
                  Şube sahibi e-posta adresi
                </label>
                <input
                  id={ownerEmailId}
                  name="email"
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="sahip@baksan.com"
                  className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>

              <Button
                type="submit"
                variant="outline"
                disabled={ownerSubmitting}
                className="h-10 cursor-pointer rounded-full border-warm-border bg-warm-ivory/70 px-4 text-xs font-medium text-cocoa hover:bg-warm-border/40"
              >
                {ownerSubmitting ? "Oluşturuluyor..." : "Hesap oluştur"}
              </Button>
            </form>

            {ownerError && (
              <p role="alert" className="m-0 mt-2 text-xs text-baksan-red">
                {ownerError}
              </p>
            )}

            {/* One-time temporary password box — show only when POST /owners succeeds */}
            {temporaryPassword && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-baksan-gold/40 bg-baksan-gold/10 px-3.5 py-2.5">
                <div className="text-xs text-cocoa">
                  <p className="m-0 font-semibold">
                    Geçici şifre (yalnızca bir kez gösterilir):
                  </p>
                  <code className="mt-0.5 inline-block font-mono text-sm font-bold text-baksan-red">
                    {temporaryPassword}
                  </code>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyPassword}
                  className="h-8 cursor-pointer gap-1.5 rounded-full border-warm-border bg-menu-card px-3 text-xs text-cocoa"
                >
                  {copied ? (
                    <>
                      <Check className="size-3" aria-hidden="true" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" aria-hidden="true" />
                      Kopyala
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}