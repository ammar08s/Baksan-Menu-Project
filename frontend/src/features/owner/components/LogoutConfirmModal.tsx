import { LogOut } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";

type LogoutConfirmModalProps = {
  open: boolean;
  isLoggingOut: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function LogoutConfirmModal({
  open,
  isLoggingOut,
  onCancel,
  onConfirm,
}: LogoutConfirmModalProps) {
  return (
    <ConfirmModal
      open={open}
      title="Çıkış yapmak istiyor musunuz?"
      description="Oturumunuz kapatılacak ve tekrar giriş yapmanız gerekecektir."
      icon={<LogOut className="size-5" />}
      confirmLabel="Çıkış yap"
      confirmingLabel="Çıkış yapılıyor..."
      isConfirming={isLoggingOut}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
