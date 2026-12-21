import { Navigate, useLocation } from "react-router";
import { useAuth } from "./AuthContext";
import type { UserRole } from "./auth.types";
import { getPostLoginPath } from "../login/postLoginPath";
import type { ReactNode } from "react";

type RequireAuthProps = {
  allowedRole?: UserRole;
  children: ReactNode;
};
export default function RequireAuth({ allowedRole, children }: RequireAuthProps) {
  const { isLoading, user } = useAuth()
  const { pathname } = useLocation()

  if (isLoading){
    return (
      <main className="grid min-h-screen place-items-center bg-warm-ivory">
        <span className="size-6 animate-spin rounded-full border-2 border-baksan-red/30 border-t-baksan-red" />
      </main>
    );
  }

  if (!isLoading && !user) {
    return <Navigate to={"/login"} replace/>
  }

  if (user && user.mustChangePassword && pathname !== "/change-password" ){
    return <Navigate to={"/change-password"} replace/>
  }

  if (user && allowedRole && user.role !== allowedRole){
    return <Navigate to={getPostLoginPath(user)}/>
  }

  return (
    <>{children}</>
  )
}
