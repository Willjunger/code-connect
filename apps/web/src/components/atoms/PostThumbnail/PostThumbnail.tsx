import { cva, type VariantProps } from 'class-variance-authority'
import { useState } from 'react'
import { assetUrl } from '../../../posts/api'

const thumbnailVariants = cva('grid w-full place-items-center overflow-hidden rounded-lg bg-muted shadow-xl', {
  variants: {
    size: { card: 'h-52 md:h-48', detail: 'h-80' },
  },
  defaultVariants: { size: 'card' },
})

type Props = { src: string | null; title: string; className?: string } & VariantProps<typeof thumbnailVariants>

export function PostThumbnail({ src, title, size, className }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const resolved = assetUrl(src)
  const failed = failedSrc === resolved
  return (
    <div className={thumbnailVariants({ size, className })}>
      {resolved && !failed ? (
        <img src={resolved} alt={`Imagem de capa: ${title}`} className="h-full w-full object-cover" onError={() => setFailedSrc(resolved)} />
      ) : (
        <div role="img" aria-label={`Sem imagem de capa para ${title}`} className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface text-muted">
          <span aria-hidden="true" className="font-material-icons text-3xl">image_not_supported</span>
          <span className="text-sm">Sem imagem de capa</span>
        </div>
      )}
    </div>
  )
}
