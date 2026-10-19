import axios from 'axios'
import { getToken } from '../auth/session'

export type Author = { id: string; name: string; handle: string; avatarUrl: string | null }
export type Post = {
  id: string; title: string; description: string; code: string | null; tags: string[]
  thumbnailUrl: string | null; createdAt: string; authorId: string; authorName: string
  authorHandle: string; authorAvatarUrl: string | null; likeCount: number; commentCount: number; likedByMe: boolean
}
export type PostPage = { items: Post[]; total: number; page: number; pageSize: number }
export type Comment = {
  id: string; postId: string; parentId: string | null; body: string; createdAt: string
  authorId: string; authorName: string; authorHandle: string; authorAvatarUrl: string | null
}
export type PublicProfile = Author & { bio: string | null; postCount: number }
export type PostQuery = { q?: string; tag?: string[]; sort?: 'recent' | 'popular'; page?: number; pageSize?: number; authorId?: string; likedBy?: string }

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const api = axios.create({ baseURL })

function authHeaders() {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : undefined
}

export function assetUrl(path: string | null): string | null {
  return path ? new URL(path, baseURL).toString() : null
}

export async function listPosts(query: PostQuery = {}): Promise<PostPage> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item))
    else if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const { data } = await api.get<PostPage>('/posts', { params, headers: authHeaders() })
  return data
}

export async function getPost(id: string): Promise<Post> {
  return (await api.get<Post>(`/posts/${id}`, { headers: authHeaders() })).data
}

export async function getTags(): Promise<string[]> {
  return (await api.get<string[]>('/tags')).data
}

export async function getComments(id: string): Promise<Comment[]> {
  return (await api.get<Comment[]>(`/posts/${id}/comments`)).data
}

export async function setLike(id: string, liked: boolean): Promise<Post> {
  const headers = authHeaders()
  return (liked ? await api.put<Post>(`/posts/${id}/likes/me`, undefined, { headers }) : await api.delete<Post>(`/posts/${id}/likes/me`, { headers })).data
}

export async function createComment(id: string, body: string, parentId?: string): Promise<Comment> {
  return (await api.post<Comment>(`/posts/${id}/comments`, { body, parentId }, { headers: authHeaders() })).data
}

export async function createPost(input: { title: string; description: string; code: string; tags: string[]; thumbnail: File | null }): Promise<Post> {
  const form = new FormData()
  form.set('title', input.title)
  form.set('description', input.description)
  form.set('code', input.code)
  form.set('tags', JSON.stringify(input.tags))
  if (input.thumbnail) form.set('thumbnail', input.thumbnail)
  return (await api.post<Post>('/posts', form, { headers: authHeaders() })).data
}

export async function getProfile(id: string): Promise<PublicProfile> {
  return (await api.get<PublicProfile>(`/users/${id}`)).data
}
