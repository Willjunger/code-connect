export function Divider({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-4 text-sm leading-normal whitespace-nowrap text-foreground before:h-px before:flex-1 before:bg-muted before:content-[''] after:h-px after:flex-1 after:bg-muted after:content-['']">
      <span>{children}</span>
    </div>
  )
}
