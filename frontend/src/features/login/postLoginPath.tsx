import type { AuthUser } from "../auth/auth.types";

type PostLoginPathResult = "/change-password" | "/admin" | "/owner"
export function getPostLoginPath(user: AuthUser): PostLoginPathResult {
  if (user.mustChangePassword) {
    return "/change-password";
  }
  if (user.role === "CENTRAL_ADMIN") {
    return "/admin";
  }
  return "/owner";
}
