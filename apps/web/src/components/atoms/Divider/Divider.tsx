import './Divider.css'

export function Divider({ children }: { children: string }) {
  return <div className="divider"><span>{children}</span></div>
}
