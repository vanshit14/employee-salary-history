export type UserRole = 'ADMIN' | 'USER'

export interface AuthUser {
  employeeCode: string
  name: string
  email: string
  role: UserRole
}
