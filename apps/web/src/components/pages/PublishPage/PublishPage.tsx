import { useEffect, useState } from 'react'
import { createPost } from '../../../posts/api'
import { Button } from '../../atoms/Button/Button'
import { Tag } from '../../atoms/Tag/Tag'

type Props = { onPublished: (id: string) => void }

export function PublishPage({ onPublished }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [code, setCode] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!thumbnail) { setPreview(''); return }
    const url = URL.createObjectURL(thumbnail)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [thumbnail])

  function addTag() {
    const tag = tagInput.trim()
    if (tag && tag.length <= 30 && tags.length < 8 && !tags.includes(tag)) setTags((previous) => [...previous, tag])
    setTagInput('')
  }

  function reset() { setTitle(''); setDescription(''); setCode(''); setTagInput(''); setTags([]); setThumbnail(null); setError('') }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try { const post = await createPost({ title: title.trim(), description: description.trim(), code, tags, thumbnail }); onPublished(post.id) }
    catch { setError('Não foi possível publicar. Confira os dados e tente novamente.') }
    finally { setPending(false) }
  }

  return <section className="rounded-lg bg-surface p-4 md:p-8" aria-label="Nova publicação">
    <form onSubmit={(event) => { void submit(event) }} className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <div className="grid h-64 place-items-center overflow-hidden rounded-lg bg-muted md:h-80">{preview ? <img src={preview} alt="Prévia da imagem do projeto" className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-2 text-surface"><span aria-hidden="true" className="font-material-icons text-3xl">image</span>Prévia do projeto</span>}</div>
        <label className="cursor-pointer rounded-lg border border-muted px-4 py-3 text-center text-sm text-soft hover:border-accent hover:text-accent">Carregar imagem <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => { const file = event.target.files?.[0] || null; if (file && (file.size > 5 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))) { setError('Escolha uma imagem JPEG, PNG ou WebP de até 5 MB.'); return } setError(''); setThumbnail(file) }} /></label>
        {thumbnail && <div className="flex items-center gap-2 text-sm text-muted"><span>{thumbnail.name}</span><button type="button" onClick={() => setThumbnail(null)} aria-label="Remover imagem">×</button></div>}
      </div>
      <div className="flex flex-col gap-4 text-foreground">
        <h1 className="m-0 text-2xl font-semibold">Novo projeto</h1>
        <label className="flex flex-col gap-1 text-sm">Nome do projeto<input required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} className="rounded bg-muted px-3 py-2 text-base text-surface placeholder:text-surface" placeholder="React zero to hero" /></label>
        <label className="flex flex-col gap-1 text-sm">Descrição<textarea required maxLength={5000} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} className="rounded bg-muted px-3 py-2 text-base text-surface" /></label>
        <label className="flex flex-col gap-1 text-sm">Código (opcional)<textarea rows={5} maxLength={20000} value={code} onChange={(event) => setCode(event.target.value)} className="rounded bg-muted px-3 py-2 font-mono text-sm text-surface" /></label>
        <label className="flex flex-col gap-1 text-sm">Tags<input maxLength={30} value={tagInput} onChange={(event) => setTagInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ',') { event.preventDefault(); addTag() } }} onBlur={addTag} className="rounded bg-muted px-3 py-2 text-base text-surface" placeholder="Digite uma tag e pressione Enter" /></label>
        {tags.length > 0 && <div role="group" aria-label="Tags adicionadas" className="flex flex-wrap gap-2">{tags.map((tag) => <Tag key={tag} label={tag} kind="removable" onClick={() => setTags((previous) => previous.filter((item) => item !== tag))} />)}</div>}
        {error && <p role="alert" className="m-0 text-sm text-danger">{error}</p>}
        <div className="mt-2 grid grid-cols-2 gap-3"><Button variant="outline" showArrow={false} type="button" onClick={reset}>Descartar</Button><Button type="submit" disabled={pending}>{pending ? 'Publicando...' : 'Publicar'}</Button></div>
      </div>
    </form>
  </section>
}
