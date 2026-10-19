import { useEffect, useState } from 'react'
import { hasStatus } from '../../../auth/api'
import type { Post, PostPage } from '../../../posts/api'
import { getTags, listPosts, setLike } from '../../../posts/api'
import { Tag } from '../../atoms/Tag/Tag'
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl'
import { PostCard } from '../../organisms/PostCard/PostCard'

type Props = { userId: string | null; onRequireAuth: (hash: string) => void }

export function FeedPage({ userId, onRequireAuth }: Props) {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [sort, setSort] = useState<'recent' | 'popular'>('recent')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<PostPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { void getTags().then(setTags).catch(() => setTags([])) }, [])
  useEffect(() => { const timeout = window.setTimeout(() => { setSearch(query); setPage(1) }, 300); return () => window.clearTimeout(timeout) }, [query])
  useEffect(() => {
    let current = true
    setLoading(true)
    setError('')
    void listPosts({ q: search, tag: selected, sort, page }).then((data) => { if (current) setResult(data) }).catch(() => { if (current) setError('Não foi possível carregar os posts.') }).finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [search, selected, sort, page, userId])

  async function like(post: Post) {
    if (!userId) { onRequireAuth(`#post/${post.id}`); return }
    try {
      const updated = await setLike(post.id, !post.likedByMe)
      setResult((previous) => previous ? { ...previous, items: previous.items.map((item) => item.id === post.id ? updated : item) } : previous)
    } catch (failure) { if (hasStatus(failure, 401)) onRequireAuth(`#post/${post.id}`); else setError('Não foi possível atualizar a curtida.') }
  }

  function toggleTag(tag: string) {
    setSelected((previous) => previous.includes(tag) ? previous.filter((item) => item !== tag) : [...previous, tag])
    setPage(1)
  }

  return <div className="flex flex-col gap-10 md:gap-14">
    <h1 className="sr-only">Feed de posts</h1>
    <section aria-label="Buscar posts" className="flex flex-col gap-4">
      <label className="flex items-center gap-3 rounded bg-surface px-4 py-2 text-soft">
        <span aria-hidden="true" className="font-material-icons text-2xl">search</span>
        <span className="sr-only">Buscar posts</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Digite o que você procura" className="min-w-0 flex-1 border-0 bg-transparent py-1 text-base text-foreground outline-none placeholder:text-soft md:text-lg" />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filtrar por tags" className="flex flex-wrap gap-2 md:gap-4">
          {tags.map((tag) => <Tag key={tag} label={tag} kind="filter" selected={selected.includes(tag)} onClick={() => toggleTag(tag)} />)}
        </div>
        {(selected.length > 0 || query) && <button type="button" onClick={() => { setSelected([]); setQuery(''); setPage(1) }} className="text-sm text-muted underline hover:text-accent">Limpar tudo</button>}
      </div>
    </section>
    <section aria-label="Publicações" className="flex flex-col gap-8">
      <SegmentedControl label="Ordenar posts" options={[{ value: 'recent', label: 'Recentes' }, { value: 'popular', label: 'Populares' }]} value={sort} onChange={(value) => { setSort(value); setPage(1) }} />
      {loading && <p role="status" className="text-center text-soft">Carregando posts...</p>}
      {error && <p role="alert" className="text-center text-danger">{error}</p>}
      {!loading && !error && result?.items.length === 0 && <p className="text-center text-soft">Nenhum post encontrado.</p>}
      {!loading && !error && result && <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">{result.items.map((post) => <PostCard key={post.id} post={post} onLike={(item) => { void like(item) }} />)}</div>}
      {!loading && !error && result && result.total > result.pageSize && <div className="flex items-center justify-center gap-4 text-sm text-soft"><button type="button" disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="disabled:opacity-40">Anterior</button><span>Página {page} de {Math.ceil(result.total / result.pageSize)}</span><button type="button" disabled={page >= Math.ceil(result.total / result.pageSize)} onClick={() => setPage((value) => value + 1)} className="disabled:opacity-40">Próxima</button></div>}
    </section>
  </div>
}
