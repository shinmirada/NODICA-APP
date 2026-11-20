import { ArrowRight, BookOpenText, BrainCircuit, Braces, CircleHelp, Code2, FileCheck2, LayoutDashboard, Menu, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import FeatureCard from '../components/ui/FeatureCard'
import { useApiHealth } from '../hooks/useApiHealth'

const links = [
  { label: 'Visión general', href: '#inicio', icon: LayoutDashboard },
  { label: 'Incorporación', href: '#modulo-formacion', icon: BookOpenText },
  { label: 'Asistente', href: '#modulo-mentor', icon: BrainCircuit },
  { label: 'Revisión técnica', href: '#modulo-revision', icon: Code2 },
]

function App() {
  const [open, setOpen] = useState(false)
  const health = useApiHealth()
  const available = health.kind === 'ready' && health.data.status === 'ok'

  return (
    <div className="bg-mesh min-h-screen text-nodica-navy">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        {open && <button type="button" aria-label="Cerrar navegación" onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-nodica-ink/50 lg:hidden" />}
        <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-30 flex w-[270px] flex-col bg-nodica-navy p-6 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0`}>
          <div className="flex items-center justify-between">
            <a href="#inicio" onClick={() => setOpen(false)} className="flex items-center gap-3" aria-label="NÓDICA inicio">
              <span className="brand-star" aria-hidden="true">✦</span>
              <span className="text-[20px] font-black tracking-[-.06em]">nódica<span className="text-nodica-cyan">.</span></span>
            </a>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar menú" className="lg:hidden"><X size={20}/></button>
          </div>
          <p className="mt-3 text-xs leading-5 text-[#aeb9da]">Enterprise intelligence workspace</p>
          <div className="mt-12 text-[10px] font-bold uppercase tracking-[.22em] text-[#8191c0]">Plataforma</div>
          <nav className="mt-4 flex flex-col gap-2" aria-label="Navegación principal">
            {links.map(({ label, href, icon: Icon }, index) => <a key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${index === 0 ? 'bg-nodica-sapphire text-white' : 'text-[#b5c1e0] hover:bg-white/10 hover:text-white'}`}><Icon size={18}/>{label}</a>)}
          </nav>
          <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.06] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-nodica-frozen"><ShieldCheck size={16}/> Fase inicial</div>
            <p className="mt-2 text-xs leading-6 text-[#aeb9da]">Base técnica verificable. Las funciones de IA todavía no están activas.</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[15%] rounded-full bg-nodica-cyan" /></div>
          </div>
        </aside>
        <main id="inicio" className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-[#e5ebf3]/90 bg-white/60 px-5 py-5 backdrop-blur-lg sm:px-8 lg:px-12">
            <div className="flex items-center gap-3"><button type="button" onClick={() => setOpen(true)} className="rounded-xl border border-[#e5ebf3] p-2 lg:hidden" aria-label="Abrir navegación"><Menu size={20}/></button><span className="text-xs font-semibold tracking-wide text-[#647395]">WORKSPACE <span className="mx-2 text-[#c2ccdc]">/</span> VISIÓN GENERAL</span></div>
            <div className="flex items-center gap-2 rounded-full border border-[#e4eaf2] bg-white px-3 py-2 text-xs font-semibold text-[#4b5877]" role="status" aria-live="polite">
              <span className={`h-2 w-2 rounded-full ${health.kind === 'loading' ? 'bg-amber-400' : available ? 'bg-emerald-500' : 'bg-rose-500'}`}/>
              {health.kind === 'loading' ? 'Conectando API' : available ? 'API conectada' : 'API no disponible'}
            </div>
          </header>
          <div className="mx-auto max-w-[1280px] px-5 pb-20 pt-12 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-nodica-frozen px-4 py-2 text-[11px] font-bold tracking-wide text-[#007d89]"><span className="h-2 w-2 rounded-full bg-nodica-cyan"/> ARQUITECTURA INICIAL · PRE-MVP</div>
                <h1 className="mt-6 text-[clamp(2.7rem,5vw,4.55rem)] font-semibold leading-[1.05] tracking-[-.07em]">El conocimiento de tu empresa, <span className="text-nodica-sapphire">conectado.</span></h1>
                <p className="mt-6 max-w-[630px] text-base leading-8 text-nodica-muted">Una nueva forma de acompañar equipos, organizar el aprendizaje y contrastar decisiones técnicas con agentes inteligentes y evidencias.</p>
              </div>
              <a href="#modulos" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-nodica-sapphire px-6 py-4 text-sm font-semibold text-white shadow-[0_15px_35px_rgba(64,95,250,.22)] transition-colors hover:bg-[#324cdd]">Conocer los módulos <ArrowRight size={18}/></a>
            </div>
            <section className="mt-12 grid gap-4 lg:grid-cols-[1.3fr_.7fr]" aria-label="Estado del producto">
              <div className="relative overflow-hidden rounded-[28px] bg-nodica-navy p-7 text-white sm:p-9">
                <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-nodica-sapphire/30 blur-3xl"/>
                <div className="pointer-events-none absolute bottom-[-90px] right-20 h-56 w-56 rounded-full bg-nodica-cyan/30 blur-3xl"/>
                <div className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#9fcfff]"><Braces size={18}/> Estructura definida</div>
                <h2 className="relative mt-4 max-w-lg text-2xl font-semibold tracking-tight sm:text-[30px]">Diseñado para actuar con contexto. Construido para ser verificable.</h2>
                <p className="relative mt-4 max-w-xl text-sm leading-7 text-[#bdc9e5]">Capacitación · conocimiento autorizado · revisión técnica. Los tres flujos se documentan en detalle; su implementación está pendiente.</p>
                <div className="relative mt-8 flex flex-wrap gap-2">{['React + TypeScript', 'Python + FastAPI', 'IA multiagente · prevista'].map(item => <span key={item} className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-medium text-[#e0e8ff]">{item}</span>)}</div>
              </div>
              <div className="rounded-[28px] border border-[#e0e8f2] bg-white p-7 sm:p-9">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-nodica-frozen text-[#008d99]"><FileCheck2 size={23}/></span>
                <div className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-nodica-muted">Estado de la base</div>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">Servicios mínimos</h2>
                <p className="mt-3 text-sm leading-7 text-[#697895]">Frontend inicial y endpoint de salud. No hay simulaciones de agentes activos.</p>
                <div className="mt-6 border-t border-[#edf1f7] pt-4 text-xs font-medium text-[#51607f]">{available ? `Servicio ${health.data.service} · v${health.data.version}` : 'Consulta /api/v1/health para comprobar la conexión'}</div>
              </div>
            </section>
            <section id="modulos" className="mt-16 scroll-mt-12">
              <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-nodica-sapphire">Ecosistema previsto</p><h2 className="mt-2 text-[30px] font-semibold tracking-[-.045em]">Tres capacidades. Un mismo contexto.</h2></div><div className="flex items-center gap-2 text-xs text-[#677593]"><CircleHelp size={16}/> Descripción conceptual, no funcional</div></div>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                <FeatureCard id="modulo-formacion" icon={<BookOpenText size={24}/>} accent="var(--color-nodica-sapphire)" eyebrow="01 · Personas" title="Incorporación guiada" summary="Rutas de capacitación por rol, pasos verificables y contenidos aprobados por cada organización."/>
                <FeatureCard id="modulo-mentor" icon={<BrainCircuit size={24}/>} accent="var(--color-nodica-cyan)" eyebrow="02 · Conocimiento" title="Mentor contextual" summary="Un agente con límites de acceso claros que cita las fuentes corporativas y reconoce la incertidumbre."/>
                <FeatureCard id="modulo-revision" icon={<Code2 size={24}/>} accent="var(--color-nodica-twilight)" eyebrow="03 · Ingeniería" title="Revisión multiagente" summary="Análisis estático, dos jueces especializados y un árbitro que exige evidencia y decisión humana."/>
              </div>
            </section>
            <footer className="mt-16 flex flex-col justify-between gap-2 border-t border-nodica-border pt-6 text-xs text-[#73819b] sm:flex-row"><span>© NÓDICA · Entorno de desarrollo inicial</span><span>Privacidad por diseño · Evidencia antes que certeza</span></footer>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
