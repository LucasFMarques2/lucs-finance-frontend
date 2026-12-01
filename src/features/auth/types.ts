/** Mesmo formato do AuthenticationDTO do backend */
export type LoginInput = {
  email: string
  password: string
}

/** Mesmo formato do RegisterDTO do backend */
export type RegisterInput = {
  name: string
  email: string
  password: string
}
