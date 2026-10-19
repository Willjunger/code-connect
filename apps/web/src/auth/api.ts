import axios from 'axios'

export type User = { id: string; name: string; email: string }
export type SignupInput = { name: string; email: string; password: string }
export type LoginInput = { email: string; password: string }

type LoginResponse = { access_token: string }

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
})

export async function createUser(input: SignupInput): Promise<User> {
  const { data } = await api.post<User>('/users', input)
  return data
}

export async function login(input: LoginInput): Promise<string> {
  const { data } = await api.post<LoginResponse>('/auth/login', input)
  return data.access_token
}

export async function getMe(token: string): Promise<User> {
  const { data } = await api.get<User>('/users/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data
}

export function hasStatus(error: unknown, status: number): boolean {
  return axios.isAxiosError(error) && error.response?.status === status
}
