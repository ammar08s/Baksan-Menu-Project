export type UserRole = "CENTRAL_ADMIN" | "BRANCH_OWNER"

export type AuthUser = {
    id: string,
    email: string,
    role: UserRole,
    branchId: string | null,
    mustChangePassword: boolean,
}

export type AuthSessionResponse = {
    user: AuthUser;
    csrfToken: string
}