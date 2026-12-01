/** UserResponseDTO */
export type UserProfile = {
  id: number
  userName: string
  userEmail: string
}

/** UserPatchDTO: envie só o que mudou */
export type UserPatch = {
  userName?: string
  userEmail?: string
}

/** ChangePasswordDTO */
export type ChangePasswordInput = {
  currentPassword: string
  newPassword: string
}
