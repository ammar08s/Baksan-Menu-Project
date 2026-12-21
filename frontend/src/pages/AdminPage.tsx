import { useAuth } from "@/features/auth/AuthContext"

export default function AdminPage(){
  const { logout } = useAuth()
  return (
    <div onClick={logout}>
      Çıkış yap
    </div>
  )
}