import { cva } from 'class-variance-authority'

const likeVariants = cva('flex min-w-6 flex-col items-center hover:text-accent focus-visible:outline-2 focus-visible:outline-accent', {
  variants: { liked: { true: 'text-accent', false: '' } },
  defaultVariants: { liked: false },
})

type Props = {
  id: string; likeCount: number; commentCount: number; liked: boolean
  onLike: () => void; onShare: () => void; onComments?: () => void
}

export function PostActions({ id, likeCount, commentCount, liked, onLike, onShare, onComments }: Props) {
  return (
    <div className="flex items-start gap-4 text-muted">
      <button type="button" onClick={onLike} aria-label={liked ? 'Remover curtida' : 'Curtir post'} aria-pressed={liked} className={likeVariants({ liked })}>
        <span aria-hidden="true" className="font-material-icons text-2xl">code</span>
        <span className="text-xs">{likeCount}</span>
      </button>
      <button type="button" onClick={onShare} aria-label="Compartilhar post" className="flex min-w-6 flex-col items-center hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">
        <span aria-hidden="true" className="font-material-icons text-2xl">share</span>
      </button>
      {onComments ? <button type="button" onClick={onComments} aria-label={`Ver ${commentCount} comentários`} className="flex min-w-6 flex-col items-center hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">
        <span aria-hidden="true" className="font-material-icons text-2xl">chat</span>
        <span className="text-xs">{commentCount}</span>
      </button> : <a href={`#post/${id}`} aria-label={`Ver ${commentCount} comentários`} className="flex min-w-6 flex-col items-center no-underline hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">
        <span aria-hidden="true" className="font-material-icons text-2xl">chat</span>
        <span className="text-xs">{commentCount}</span>
      </a>}
    </div>
  )
}
