import axios from "axios";

const DEFAULT_STATUS_MESSAGES: Record<number, string> = {
  400: "Geçersiz bilgiler. Lütfen alanları kontrol edin.",
  404: "İstenen kayıt bulunamadı.",
};

/**
 * Extracts a display-safe error message from an Axios error, preferring
 * status-specific Turkish copy when provided.
 */
export function getApiErrorMessage(
  err: unknown,
  fallback: string,
  statusMessages: Partial<Record<number, string>> = DEFAULT_STATUS_MESSAGES,
): string {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;
    if (serverMessage) return serverMessage;
    if (status !== undefined && statusMessages[status]) {
      return statusMessages[status] as string;
    }
  }
  return fallback;
}
