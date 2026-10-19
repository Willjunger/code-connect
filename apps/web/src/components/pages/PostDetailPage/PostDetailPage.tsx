import { useEffect, useState } from 'react'
import { hasStatus } from '../../../auth/api'
import type { Comment, Post } from '../../../posts/api'
import { createComment, getComments, getPost, setLike } from '../../../posts/api'
import { PostCard } from '../../organisms/PostCard/PostCard'

type Props = { id: string; userId: string | null; onRequireAuth: (hash: string) => void }

export function PostDetailPage({ id, userId, onRequireAuth }: Props) {
  const [post, setPost] = useState<Post | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [body, setBody] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    setLoading(true)
    setError('')
    void Promise.all([getPost(id), getComments(id)]).then(([found, loaded]) => { if (current) { setPost(found); setComments(loaded) } }).catch(() => { if (current) setError('Não foi possível carregar este post.') }).finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [id, userId])

  async function like() {
    if (!post) return
    if (!userId) { onRequireAuth(`#post/${id}`); return }
    try { setPost(await setLike(id, !post.likedByMe)) }
    catch (failure) { if (hasStatus(failure, 401)) onRequireAuth(`#post/${id}`); else setError('Não foi possível atualizar a curtida.') }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!userId) { onRequireAuth(`#post/${id}`); return }
    if (!body.trim() || pending) return
    setPending(true)
    setError('')
    try {
      const created = await createComment(id, body.trim(), replyTo || undefined)
      setComments((previous) => [...previous, created])
      setPost((previous) => previous ? { ...previous, commentCount: previous.commentCount + 1 } : previous)
      if (replyTo) setExpanded((previous) => [...new Set([...previous, replyTo])])
      setBody(''); setReplyTo(null)
    } catch (failure) { if (hasStatus(failure, 401)) onRequireAuth(`#post/${id}`); else setError('Não foi possível publicar o comentário.') }
    finally { setPending(false) }
  }

  if (loading) return <p role="status" className="text-soft">Carregando post...</p>
  if (!post) return <p role="alert" className="text-danger">{error || 'Post não encontrado.'}</p>

  return <div className="flex flex-col gap-8 md:gap-10">
    <PostCard post={post} detail onLike={() => { void like() }} />
    {post.code && <section aria-label="Código" className="flex flex-col gap-2"><h2 className="m-0 text-xl font-semibold text-muted">Código:</h2><pre className="m-0 overflow-x-auto rounded-lg bg-surface p-4 text-sm text-soft"><code>{post.code}</code></pre></section>}
    <section id="comments" aria-label="Comentários" className="rounded-lg bg-muted p-4 text-surface md:p-6">
      <h2 className="m-0 mb-5 text-xl font-semibold">Comentários</h2>
      {error && <p role="alert" className="text-danger">{error}</p>}
      <form onSubmit={(event) => { void submit(event) }} className="mb-6 flex flex-col gap-2">
        <label htmlFor="comment-body" className="font-semibold">{replyTo ? 'Sua resposta' : 'Seu comentário'}</label>
        <textarea id="comment-body" value={body} onChange={(event) => setBody(event.target.value)} maxLength={2000} rows={3} onFocus={() => { if (!userId) onRequireAuth(`#post/${id}`) }} className="w-full rounded border border-surface bg-foreground p-3 text-base text-surface" placeholder={userId ? 'Escreva seu comentário' : 'Entre para comentar'} />
        <div className="flex gap-2">{replyTo && <button type="button" onClick={() => setReplyTo(null)} className="rounded border border-surface px-3 py-2">Cancelar resposta</button>}<button type="submit" disabled={pending || !body.trim()} className="rounded bg-accent px-4 py-2 font-semibold text-accent-foreground disabled:opacity-50">{pending ? 'Publicando...' : 'Publicar comentário'}</button></div>
      </form>
      {comments.length === 0 && <p>Seja a primeira pessoa a comentar.</p>}
      <ol aria-label="Comentários do post" className="m-0 flex list-none flex-col divide-y divide-surface p-0">{comments.filter((item) => !item.parentId).map((comment) => {
        const replies = comments.filter((item) => item.parentId === comment.id)
        const isExpanded = expanded.includes(comment.id)
        return <li key={comment.id} className="py-4">
          <p className="m-0 text-sm"><strong>@{comment.authorHandle}</strong> {comment.body}</p>
          <div className="mt-2 flex gap-4 text-sm">
            <button type="button" onClick={() => userId ? setReplyTo(comment.id) : onRequireAuth(`#post/${id}`)} className="font-semibold underline">Responder</button>
            {replies.length > 0 && <button type="button" aria-expanded={isExpanded} aria-controls={`replies-${comment.id}`} onClick={() => setExpanded((previous) => previous.includes(comment.id) ? previous.filter((item) => item !== comment.id) : [...previous, comment.id])} className="underline">{isExpanded ? 'Ocultar respostas' : `Ver respostas (${replies.length})`}</button>}
          </div>
          {replies.length > 0 && <ol id={`replies-${comment.id}`} aria-label={`Respostas a @${comment.authorHandle}`} className={isExpanded ? 'ml-6 mt-3 flex list-none flex-col gap-3 border-l border-surface pl-4' : 'hidden'}>{replies.map((reply) => <li key={reply.id} className="text-sm"><strong>@{reply.authorHandle}</strong> {reply.body}</li>)}</ol>}
        </li>
      })}</ol>
    </section>
  </div>
}
