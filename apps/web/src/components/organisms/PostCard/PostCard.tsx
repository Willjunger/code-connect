import { cva } from 'class-variance-authority'
import { useState } from 'react'
import { PostThumbnail } from '../../atoms/PostThumbnail/PostThumbnail'
import { Tag } from '../../atoms/Tag/Tag'
import { PostActions } from '../../molecules/PostActions/PostActions'
import type { Post } from '../../../posts/api'
import { assetUrl } from '../../../posts/api'

type Props = { post: Post; detail?: boolean; onLike: (post: Post) => void }

const titleVariants = cva('m-0 font-semibold leading-normal', {
  variants: { detail: { true: 'text-xl', false: 'text-lg' } },
  defaultVariants: { detail: false },
})

export function PostCard({ post, detail = false, onLike }: Props) {
  const [shareNotice, setShareNotice] = useState('')
  async function share() {
    const url = `${window.location.origin}${window.location.pathname}#post/${post.id}`
    try {
      if (navigator.share) await navigator.share({ title: post.title, url })
      else { await navigator.clipboard.writeText(url); setShareNotice('Link copiado') }
    } catch { setShareNotice('Não foi possível compartilhar') }
  }
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg bg-surface">
      {detail ? <div className="bg-muted p-4 md:p-6"><PostThumbnail src={post.thumbnailUrl} title={post.title} size="detail" /></div> :
        <a href={`#post/${post.id}`} className="block bg-muted p-4 md:p-6" aria-label={`Abrir ${post.title}`}><PostThumbnail src={post.thumbnailUrl} title={post.title} /></a>}
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-col gap-2 text-soft">
          {detail ? <h1 className={titleVariants({ detail })}>{post.title}</h1> : <h2 className={titleVariants({ detail })}><a className="no-underline hover:text-accent" href={`#post/${post.id}`}>{post.title}</a></h2>}
          <p className="m-0 text-sm leading-relaxed">{post.description}</p>
        </div>
        {post.tags.length > 0 && <ul aria-label="Tags" className="m-0 flex flex-wrap gap-2 p-0">{post.tags.map((tag) => <li key={tag} className="list-none"><Tag label={tag} /></li>)}</ul>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <PostActions id={post.id} likeCount={post.likeCount} commentCount={post.commentCount} liked={post.likedByMe} onLike={() => onLike(post)} onShare={() => { void share() }} onComments={detail ? () => document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' }) : undefined} />
          <a href={`#perfil/${post.authorId}`} className="flex items-center gap-2 text-sm font-semibold text-muted no-underline hover:text-accent">
            {post.authorAvatarUrl ? <img alt="" src={assetUrl(post.authorAvatarUrl) || ''} className="size-8 rounded-full object-cover" /> : <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-muted text-surface">{post.authorName.slice(0, 1)}</span>}
            <span>@{post.authorHandle}</span>
          </a>
        </div>
        {shareNotice && <p role="status" className="m-0 text-xs text-accent">{shareNotice}</p>}
      </div>
    </article>
  )
}
