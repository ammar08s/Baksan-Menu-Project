import { useAuth } from "@/features/auth/AuthContext"

export default function BranchOwnerPage(){
  const { logout } = useAuth()
  return (
    <div onClick={logout}>
      Çıkış yap
    </div>
  )
}