import { useCallback, useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { Plus, PowerOff } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import type {
  AdminBranch,
  AdminBranchesResponse,
  CreateBranchOwnerResponse,
  CreateBranchResponse,
} from "../../admin.types";
import { AdminBranchCard } from "./AdminBranchCard";

type BranchesStatus = "loading" | "success" | "error";

export default function AdminBranchesTab() {
  const [branches, setBranches] = useState<AdminBranch[]>([]);
  const [status, setStatus] = useState<BranchesStatus>("loading");
  const [retryCount, setRetryCount] = useState(0);

  const [newBranchName, setNewBranchName] = useState("");
  const [creatingBranch, setCreatingBranch] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [branchToDeactivate, setBranchToDeactivate] = useState<AdminBranch | null>(null);
  const [deactivatingBranch, setDeactivatingBranch] = useState(false);
  const [deactivateError, setDeactivateError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBranches() {
      try {
        const res = await api.get<AdminBranchesResponse>("/admin/branches", {
          signal: controller.signal,
        });
        setBranches(res.data.branches);
        setStatus("success");
      } catch (err) {
        if (axios.isCancel(err)) return;
        setStatus("error");
      }
    }

    loadBranches();
    return () => controller.abort();
  }, [retryCount]);

  async function handleCreateBranch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creatingBranch) return;

    const trimmedName = newBranchName.trim();
    if (!trimmedName) {
      setCreateError("Lütfen geçerli bir şube adı girin.");
      return;
    }

    setCreateError(null);
    setCreatingBranch(true);

    try {
      const res = await api.post<CreateBranchResponse>("/admin/branches", {
        name: trimmedName,
      });
      setBranches((prev) =>
        [...prev, res.data.branch].sort((a, b) =>
          a.name.localeCompare(b.name, "tr"),
        ),
      );
      setNewBranchName("");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        setCreateError("Şube adı geçersiz veya boş.");
      } else {
        setCreateError("Şube oluşturulamadı. Lütfen tekrar deneyin.");
      }
    } finally {
      setCreatingBranch(false);
    }
  }

  const handleRequestDeactivate = useCallback((branch: AdminBranch) => {
    setDeactivateError(null);
    setBranchToDeactivate(branch);
  }, []);

  async function handleConfirmDeactivate() {
    if (!branchToDeactivate || deactivatingBranch) return;

    setDeactivatingBranch(true);
    setDeactivateError(null);

    try {
      await api.post(
        `/admin/branches/${encodeURIComponent(branchToDeactivate.id)}/deactivate`,
      );
      const deactivatedId = branchToDeactivate.id;
      setBranches((prev) =>
        prev.map((branch) =>
          branch.id === deactivatedId
            ? { ...branch, deactivatedAt: new Date().toISOString() }
            : branch,
        ),
      );
      setBranchToDeactivate(null);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        setDeactivateError("Şube bulunamadı.");
      } else {
        setDeactivateError("Şube pasifleştirilemedi. Lütfen tekrar deneyin.");
      }
    } finally {
      setDeactivatingBranch(false);
    }
  }

  const handleCreateOwner = useCallback(async (branchId: string, email: string) => {
    try {
      const res = await api.post<CreateBranchOwnerResponse>(
        `/admin/branches/${encodeURIComponent(branchId)}/owners`,
        { email },
      );
      const createdUser = res.data.user;
      setBranches((prev) =>
        prev.map((branch) =>
          branch.id === branchId
            ? {
                ...branch,
                users: [
                  ...branch.users,
                  {
                    id: createdUser.id,
                    email: createdUser.email,
                    role: createdUser.role,
                    mustChangePassword: createdUser.mustChangePassword,
                  },
                ].sort((a, b) => a.email.localeCompare(b.email, "tr")),
              }
            : branch,
        ),
      );
      return { temporaryPassword: res.data.temporaryPassword };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const statusCode = err.response?.status;
        if (statusCode === 409) {
          throw new Error("Bu e-posta adresi zaten kullanılıyor.", { cause: err });
        }
        if (statusCode === 400) {
          throw new Error("Geçersiz e-posta adresi veya pasif şube.", { cause: err });
        }
      }
      throw new Error("Şube sahibi hesabı oluşturulamadı.", { cause: err });
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Create branch form */}
      <Card className="rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
        <CardContent className="p-5">
          <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-baksan-gold uppercase">
            YENİ ŞUBE
          </p>
          <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-cocoa">
            Şube Oluştur
          </h2>
          <p className="m-0 mt-1 text-xs text-cocoa/70">
            Şube oluşturulduğunda QR menü için benzersiz bir genel kimlik
            otomatik üretilir.
          </p>

          <form
            onSubmit={handleCreateBranch}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1">
              <label
                htmlFor="new-branch-name"
                className="block text-xs font-medium text-cocoa"
              >
                Şube adı
              </label>
              <input
                id="new-branch-name"
                name="name"
                type="text"
                required
                value={newBranchName}
                onChange={(event) => {
                  setNewBranchName(event.target.value);
                  setCreateError(null);
                }}
                placeholder="Örn. Baksan Kadıköy"
                className="h-10 w-full rounded-xl border border-input bg-warm-ivory/40 px-3.5 text-sm text-cocoa placeholder:text-cocoa/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </div>

            <Button
              type="submit"
              disabled={creatingBranch}
              aria-busy={creatingBranch}
              className="h-10 cursor-pointer gap-1.5 rounded-full bg-baksan-red px-5 text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              {creatingBranch ? "Oluşturuluyor..." : "Şube oluştur"}
            </Button>
          </form>

          {createError && (
            <p role="alert" className="m-0 mt-2.5 text-xs text-baksan-red">
              {createError}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Branches list */}
      <section aria-label="Şubeler listesi" className="space-y-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className="m-0 font-serif text-xl font-semibold text-cocoa">
            Şubeler
          </h2>
          {status === "success" && (
            <span className="text-xs text-cocoa/60">
              {branches.length} şube
            </span>
          )}
        </div>

        {status === "loading" && (
          <div className="space-y-3.5" aria-busy="true" aria-live="polite">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl border border-warm-border bg-menu-card"
              />
            ))}
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center"
          >
            <p className="m-0 font-serif text-lg font-semibold text-cocoa">
              Şubeler yüklenemedi
            </p>
            <p className="m-0 mt-1 text-xs text-cocoa/70">
              Bir hata oluştu. Lütfen tekrar deneyin.
            </p>
            <Button
              type="button"
              onClick={() => {
                setStatus("loading");
                setRetryCount((c) => c + 1);
              }}
              className="mt-4 h-10 cursor-pointer rounded-full bg-baksan-red px-5 text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              Tekrar dene
            </Button>
          </div>
        )}

        {status === "success" && branches.length === 0 && (
          <div className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center">
            <p className="m-0 font-serif text-lg font-semibold text-cocoa">
              Henüz şube bulunmuyor
            </p>
            <p className="m-0 mt-1 text-xs text-cocoa/70">
              Yukarıdaki formdan ilk şubeyi oluşturabilirsiniz.
            </p>
          </div>
        )}

        {status === "success" &&
          branches.map((branch) => (
            <AdminBranchCard
              key={branch.id}
              branch={branch}
              onRequestDeactivate={handleRequestDeactivate}
              onCreateOwner={handleCreateOwner}
            />
          ))}
      </section>

      <ConfirmModal
        open={branchToDeactivate !== null}
        title={`${branchToDeactivate?.name ?? "Bu şube"} pasifleştirilsin mi?`}
        description="Şube pasifleştirildiğinde müşteri QR menüsü kapanır, ancak şube kayıtları ve menü ayarları korunur."
        icon={<PowerOff className="size-5" />}
        confirmLabel="Pasifleştir"
        confirmingLabel="Pasifleştiriliyor..."
        isConfirming={deactivatingBranch}
        error={deactivateError}
        onCancel={() => {
          if (!deactivatingBranch) setBranchToDeactivate(null);
        }}
        onConfirm={handleConfirmDeactivate}
      />
    </div>
  );
}
