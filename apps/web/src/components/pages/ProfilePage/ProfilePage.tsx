import { useEffect, useState } from 'react'
import { hasStatus } from '../../../auth/api'
import type { Post, PostPage, PublicProfile } from '../../../posts/api'
import { assetUrl, getProfile, listPosts, setLike } from '../../../posts/api'
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl'
import { PostCard } from '../../organisms/PostCard/PostCard'

type Props = { id: string; userId: string | null; onRequireAuth: (hash: string) => void }

export function ProfilePage({ id, userId, onRequireAuth }: Props) {
  const [profile, setProfile] = useState<PublicProfile | null>(null)
  const [posts, setPosts] = useState<PostPage | null>(null)
  const [tab, setTab] = useState<'projects' | 'liked'>('projects')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { let current = true; void getProfile(id).then((value) => { if (current) setProfile(value) }).catch(() => { if (current) setError('Perfil não encontrado.') }); return () => { current = false } }, [id])
  useEffect(() => {
    let current = true
    setLoading(true)
    void listPosts(tab === 'projects' ? { authorId: id, page } : { likedBy: id, page }).then((value) => { if (current) setPosts(value) }).catch(() => { if (current) setError('Não foi possível carregar os posts.') }).finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [id, tab, page, userId])

  async function like(post: Post) {
    if (!userId) { onRequireAuth(`#post/${post.id}`); return }
    try {
      const updated = await setLike(post.id, !post.likedByMe)
      setPosts((previous) => previous ? { ...previous, items: previous.items.map((item) => item.id === post.id ? updated : item) } : previous)
    } catch (failure) { if (hasStatus(failure, 401)) onRequireAuth(`#post/${post.id}`); else setError('Não foi possível atualizar a curtida.') }
  }

  if (error && !profile) return <p role="alert" className="text-danger">{error}</p>
  return <div className="flex flex-col gap-8">
    {profile && <section className="flex flex-col gap-6 border-b border-surface pb-8 md:flex-row md:items-center" aria-label="Perfil público">
      {profile.avatarUrl ? <img alt="" src={assetUrl(profile.avatarUrl) || ''} className="size-40 rounded-full object-cover" /> : <span aria-hidden="true" className="grid size-40 place-items-center rounded-full bg-surface text-3xl text-accent">{profile.name.slice(0, 1)}</span>}
      <div className="flex flex-col gap-2"><span className="text-sm text-muted">@{profile.handle}</span><h1 className="m-0 text-2xl font-semibold text-accent">{profile.name}</h1>{profile.bio && <p className="m-0 max-w-2xl text-base text-soft">{profile.bio}</p>}<p className="m-0 text-sm text-muted">{profile.postCount} {profile.postCount === 1 ? 'Projeto' : 'Projetos'}</p></div>
    </section>}
    <SegmentedControl label="Posts do perfil" options={[{ value: 'projects', label: id === userId ? 'Meus projetos' : 'Projetos' }, { value: 'liked', label: 'Aprovados' }]} value={tab} onChange={(value) => { setTab(value); setPage(1) }} />
    {loading && <p role="status" className="text-center text-soft">Carregando projetos...</p>}
    {error && <p role="alert" className="text-danger">{error}</p>}
    {!loading && !error && posts?.items.length === 0 && <p className="text-center text-soft">Nenhum projeto nesta aba.</p>}
    {!loading && !error && posts && <div className="grid gap-6 lg:grid-cols-2">{posts.items.map((post) => <PostCard key={post.id} post={post} onLike={(item) => { void like(item) }} />)}</div>}
    {!loading && !error && posts && posts.total > posts.pageSize && <div className="flex justify-center gap-4 text-sm text-soft"><button type="button" disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="disabled:opacity-40">Anterior</button><span>Página {page} de {Math.ceil(posts.total / posts.pageSize)}</span><button type="button" disabled={page >= Math.ceil(posts.total / posts.pageSize)} onClick={() => setPage((value) => value + 1)} className="disabled:opacity-40">Próxima</button></div>}
  </div>
}
