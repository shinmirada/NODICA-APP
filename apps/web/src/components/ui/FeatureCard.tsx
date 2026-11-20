import type { ReactNode } from 'react'

type Props = {
  icon: ReactNode
  eyebrow: string
  title: string
  summary: string
  accent: string
  id: string
}

export default function FeatureCard({ icon, eyebrow, title, summary, accent, id }: Props) {
  return (
    <article id={id} className="group rounded-[24px] border border-nodica-border bg-white p-6 shadow-[0_16px_50px_rgba(28,40,78,.04)] transition-transform hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <span style={{ background: accent }} className="grid h-12 w-12 place-items-center rounded-2xl text-white">{icon}</span>
        <span className="rounded-full bg-[#f2f5f9] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-nodica-muted">Diseño previsto</span>
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-nodica-sapphire">{eyebrow}</p>
      <h3 className="mt-2 text-xl font-semibold tracking-tight text-nodica-navy">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-nodica-muted">{summary}</p>
      <div className="mt-6 border-t border-[#eef1f5] pt-4 text-xs font-semibold text-nodica-muted">Módulo por implementar · P0</div>
    </article>
  )
}
