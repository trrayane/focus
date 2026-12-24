import { useEffect, useMemo, useState } from 'react'
import { Search, Bell, Plus, Pencil, X, CalendarDays, Settings, ListTodo, Timer, CheckCheck, ChevronDown, ChevronRight, ListChecks, LayoutGrid, Sun, Moon, SquareCheck, Hourglass } from 'lucide-react'
import { TAGS, DEF_TAGS, couleur, COLS, jour, fmt, quand, prog, tri, demo, useLocal, useWide } from './data.js'
import { Check, Hash, Dots, MonthCal, TaskForm, Detail, TagMenu, NewTag } from './ui.jsx'

const ICOL = { todo: ListTodo, doing: Timer, done: CheckCheck }
const Logo = () => (
  <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
    <path d="M20 2l4.6 3.4 5.7-.3 1.9 5.4 4.7 3.2-1.6 5.5 1.6 5.5-4.7 3.2-1.9 5.4-5.7-.3L20 38l-4.6-3.4-5.7.3-1.9-5.4-4.7-3.2 1.6-5.5-1.6-5.5 4.7-3.2 1.9-5.4 5.7.3z" fill="#3b6ff5" />
    <path d="M13 20.5l4.5 4.5 9.5-10" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function App() {
  const [tasks, setTasks] = useLocal('ff3-tasks', demo)
  const [name, setName] = useLocal('ff3-name', '')
  const [view, setView] = useState('board')
  const [form, setForm] = useState(null)   // { init } pour ajout ou modification
  const [detail, setDetail] = useState(null)
  const [sel, setSel] = useState(jour())
  const [q, setQ] = useState(''), [tag, setTag] = useState('')
  const wide = useWide()
  const [tags, setTags] = useLocal('ordo-tags', DEF_TAGS)
  for (const k of Object.keys(TAGS)) delete TAGS[k]
  Object.assign(TAGS, tags)
  const addTag = (n, col) => setTags(t => ({ ...t, [n]: col }))
  const delTag = n => {
    const u = tasks.filter(t => t.tag === n).length
    if (confirm(`Supprimer l'étiquette #${n} ?${u ? ` Elle reste affichée en gris sur ${u} tâche(s).` : ''}`)) { setTags(t => { const x = { ...t }; delete x[n]; return x }); if (tag === n) setTag('') }
  }
  const [theme, setTheme] = useLocal('ordo-theme', () => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  useEffect(() => { document.documentElement.dataset.theme = theme; document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#0f1115' : '#3b6ff5' }, [theme])
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  // cocher une sous-tâche fait passer la tâche « En cours »
  const patch = (id, p) => setTasks(ts => ts.map(t => {
    if (t.id !== id) return t
    const n = { ...t, ...p }
    if (p.subs && n.status === 'todo' && n.subs.some(s => s.done)) n.status = 'doing'
    return n
  }))
  const toggle = t => patch(t.id, { status: t.status === 'done' ? 'todo' : 'done' })
  const remove = t => { if (confirm(`Supprimer « ${t.title} » ?`)) { setTasks(ts => ts.filter(x => x.id !== t.id)); setForm(null); setDetail(null) } }
  const save = d => { setTasks(ts => ts.some(t => t.id === d.id) ? ts.map(t => t.id === d.id ? d : t) : [...ts, { ...d, id: Date.now().toString(36) }]); setForm(null) }
  const add = (init = {}) => setForm({ init })
  const edit = t => setForm({ init: t })

  const shown = useMemo(() => tasks.filter(t => (!tag || t.tag === tag) && (!q || (t.title + ' ' + t.note).toLowerCase().includes(q.toLowerCase()))).sort(tri), [tasks, q, tag])
  const marks = useMemo(() => new Set(tasks.map(t => t.date)), [tasks])
  const ctx = { tasks, shown, name, setName, setTasks, toggle, patch, remove, add, edit, sel, setSel, marks, q, setQ, tag, setTag, view, setView, setDetail, theme, toggleTheme, tags, addTag, delTag }

  const sheet = form && <TaskForm wide={wide} init={form.init} onSave={save} onClose={() => setForm(null)} onAddTag={addTag} onDelete={form.init.id ? () => remove(form.init) : null} />
  if (wide) return <><Desktop {...ctx} />{sheet}</>
  const d = tasks.find(t => t.id === detail)
  return (
    <div className="m-app">
      {form ? sheet : d ? <Detail t={d} onBack={() => setDetail(null)} onEdit={() => edit(d)} onPatch={p => patch(d.id, p)} onDelete={() => remove(d)} /> : <><Mobile {...ctx} /><MNav view={view} setView={setView} theme={theme} toggleTheme={toggleTheme} onAdd={() => add(view === 'cal' ? { date: sel } : {})} /></>}
    </div>
  )
}

/* ---------------- ordinateur ---------------- */
function Desktop(c) {
  const { tasks, shown, view, setView, add } = c
  const nav = [['board', 'Tâches', LayoutGrid, tasks.filter(t => t.status !== 'done').length], ['cal', 'Calendrier', CalendarDays], ['settings', 'Réglages', Settings]]
  return (
    <div className="d-shell">
      <aside className="side">
        <div className="brand"><Logo /> Focus</div>
        <nav>{nav.map(([k, l, I, n]) => (
          <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)} aria-current={view === k ? 'page' : undefined}><I size={18} />{l}{n ? <em>{n}</em> : null}</button>))}
        </nav>
        <p className="side-lab">Étiquettes</p>
        <nav>{Object.keys(TAGS).map(t => (
          <button key={t} className={c.tag === t ? 'on' : ''} onClick={() => { c.setTag(c.tag === t ? '' : t); setView('board') }}>
            <i className="pt" style={{ background: couleur(t) }} />{t}<em>{tasks.filter(x => x.tag === t).length}</em></button>))}
        </nav>
        <NewTag onAdd={c.addTag} />
        <button className="user" onClick={() => setView('settings')}>
          <span className="av">{(c.name || '?')[0].toUpperCase()}</span>
          <span><b>{c.name || 'Ajoute ton prénom'}</b><small>{tasks.filter(t => t.status === 'done').length} tâches terminées</small></span>
          <ChevronRight size={18} />
        </button>
      </aside>
      <main className="d-main">
        <div className="topbar">
          <label className="search"><Search size={18} /><input placeholder="Rechercher une tâche..." value={c.q} onChange={e => c.setQ(e.target.value)} /></label>
          <button className="ib" aria-label="Aujourd'hui" onClick={() => { c.setSel(jour()); setView('cal') }}><Bell size={18} />{tasks.some(t => t.date === jour() && t.status !== 'done') && <i className="dot" />}</button>
          <button className="ib" aria-label="Changer de thème" onClick={c.toggleTheme}>{c.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        </div>
        {view === 'board' && <BoardPage {...c} />}
        {view === 'cal' && <CalView {...c} />}
        {view === 'settings' && <SettingsView {...c} />}
      </main>
    </div>
  )
}

function BoardPage(c) {
  const { tasks, shown, add, setTasks } = c
  const [pick, setPick] = useState(null)   // null = pas en mode sélection, sinon Set d'identifiants
  const n = pick ? pick.size : 0
  const apply = f => { setTasks(ts => ts.map(t => pick.has(t.id) ? f(t) : t)); setPick(null) }
  const del = () => confirm(`Supprimer ${n} tâche${n > 1 ? 's' : ''} ?`) && (setTasks(ts => ts.filter(t => !pick.has(t.id))), setPick(null))
  const mois = fmt(jour(), { month: 'long' })
  return <>
    <div className="toolbar">
      <div><b>{mois[0].toUpperCase() + mois.slice(1)}</b><small>{fmt(jour(), { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</small></div>
      <div className="sep" />
      <div><b>{c.name ? `Bonjour, ${c.name}` : 'Tableau'}</b><small>{tasks.filter(t => t.date === jour() && t.status !== 'done').length} tâche(s) aujourd'hui</small></div>
      <span className="grow" />
      <TagMenu value={c.tag} onChange={c.setTag} tasks={tasks} />
      <button className="btn-g" onClick={() => add()}><Plus size={18} /> Créer une tâche</button>
    </div>
    <div className="board-head">
      <div><h2>{shown.length} carte{shown.length > 1 ? 's' : ''} affichée{shown.length > 1 ? 's' : ''}</h2>
        <small>{c.tag ? '#' + c.tag : 'Toutes les tâches'}{c.q ? ` · « ${c.q} »` : ''}{(c.tag || c.q) && <button className="reset" onClick={() => { c.setTag(''); c.setQ('') }}>Effacer</button>}</small></div>
      <div className="acts">
        <button className={'act-b' + (pick ? ' on' : '')} onClick={() => setPick(pick ? null : new Set())}><SquareCheck size={16} />{pick ? `Annuler (${n})` : 'Sélectionner'}</button>
        <button className="act-b rouge" disabled={!n} onClick={del}><X size={16} />Supprimer</button>
        <button className="act-b bleu" disabled={!n} onClick={() => apply(t => ({ ...t, status: 'done' }))}><CheckCheck size={16} />Terminer</button>
        <button className="act-b orange" disabled={!n} onClick={() => apply(t => ({ ...t, status: 'doing' }))}><Hourglass size={16} />Mettre en cours</button>
      </div>
    </div>
    <Board {...c} pick={pick} setPick={setPick} />
  </>
}

function Board({ shown, patch, toggle, remove, edit, add, pick, setPick }) {
  const [over, setOver] = useState(null)
  const choose = t => setPick(p => { const s = new Set(p); s.has(t.id) ? s.delete(t.id) : s.add(t.id); return s })
  return (
    <div className="board">
      {COLS.map(([k, l]) => {
        const L = shown.filter(t => t.status === k), I = ICOL[k]
        return (
          <section key={k} className={'col' + (over === k ? ' over' : '')} onDragOver={e => { e.preventDefault(); setOver(k) }} onDragLeave={e => !e.currentTarget.contains(e.relatedTarget) && setOver(null)}
            onDrop={e => { e.preventDefault(); setOver(null); patch(e.dataTransfer.getData('text'), { status: k }) }}>
            <header><I size={18} /><b>{l} ({L.length})</b><button onClick={() => add({ status: k })} aria-label={'Ajouter dans ' + l}><Plus size={19} /></button></header>
            {L.map(t => <KCard key={t.id} t={t} toggle={toggle} remove={remove} edit={edit} picked={pick?.has(t.id)} onPick={pick ? () => choose(t) : null} />)}
            {!L.length && <p className="vide">Dépose une carte ici</p>}
          </section>
        )
      })}
    </div>
  )
}

function KCard({ t, toggle, remove, edit, picked, onPick }) {
  const fg = couleur(t.tag), p = prog(t), done = t.status === 'done', late = !done && t.date < jour()
  return (
    <article className={'kcard' + (done ? ' fini' : '') + (picked ? ' picked' : '') + (onPick ? ' picking' : '')} style={{ '--tc': fg }}
      draggable={!onPick} onDragStart={e => e.dataTransfer.setData('text', t.id)} onClick={onPick || undefined} onDoubleClick={() => !onPick && edit(t)}>
      <div className="k-top">
        <Hash tag={t.tag} />
        <button onClick={e => { e.stopPropagation(); edit(t) }} aria-label="Modifier"><Pencil size={16} /></button>
        <Check on={done} onClick={e => { e.stopPropagation(); toggle(t) }} label="Terminée" />
        <button onClick={e => { e.stopPropagation(); remove(t) }} aria-label="Supprimer"><X size={17} /></button>
      </div>
      <h3>{t.title}</h3>
      {t.note && <p><b>Note :</b> {t.note}</p>}
      {t.subs.length > 0 && !done && <><Dots p={p} /><small className="pc">{p} % fait</small></>}
      <footer className={late ? 'late' : ''}><CalendarDays size={15} />{done ? 'Terminée · ' : late ? 'En retard · ' : 'Échéance '}{quand(t.date)} à {t.time}</footer>
    </article>
  )
}

function DayList({ tasks, sel, toggle, edit, add }) {
  const L = tasks.filter(t => t.date === sel).sort(tri)
  return (
    <div className="day">
      <div className="day-head"><h2>{quand(sel) === "Aujourd'hui" ? "Aujourd'hui" : fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</h2><button className="btn-g sm" onClick={() => add({ date: sel })}><Plus size={16} /> Ajouter</button></div>
      {L.map(t => (
        <div key={t.id} className={'line' + (t.status === 'done' ? ' fini' : '')}>
          <Check on={t.status === 'done'} onClick={() => toggle(t)} label="Terminée" />
          <button onClick={() => edit(t)}><b>{t.title}</b><small>{t.note}</small></button>
          <Hash tag={t.tag} /><span className="tm">{t.time}</span>
        </div>))}
      {!L.length && <p className="vide">Rien de prévu ce jour-là.</p>}
    </div>
  )
}

function CalView(c) {
  return <div className="cal-view"><div className="panel"><MonthCal value={c.sel} onChange={c.setSel} marks={c.marks} /></div><div className="panel"><DayList {...c} /></div></div>
}

function SettingsView({ tasks, name, setName, setTasks, tags, addTag, delTag }) {
  const n = s => tasks.filter(t => t.status === s).length
  const ask = (m, f) => confirm(m) && setTasks(f)
  return (
    <div className="settings">
      <div className="stats">{[['Tâches', tasks.length], ['À faire', n('todo')], ['En cours', n('doing')], ['Terminées', n('done')]].map(([l, v]) => <div key={l}><b>{v}</b><small>{l}</small></div>)}</div>
      <div className="panel">
        <h3 className="p-titre">Étiquettes</h3>
        {Object.entries(tags).map(([t, col]) => (
          <div className="tag-line" key={t}><i className="pt" style={{ background: col }} /><span>#{t}</span><em>{tasks.filter(x => x.tag === t).length} tâche(s)</em>
            <button onClick={() => delTag(t)} aria-label={'Supprimer #' + t}><X size={16} /></button></div>))}
        <NewTag onAdd={addTag} />
      </div>
      <div className="panel">
        <label className="field">Ton prénom<input value={name} onChange={e => setName(e.target.value)} maxLength={24} placeholder="Ex. Rayane" /></label>
        <button className="act" onClick={() => ask('Supprimer les tâches terminées ?', ts => ts.filter(t => t.status !== 'done'))}>Supprimer les tâches terminées <ChevronRight size={17} /></button>
        <button className="act" onClick={() => ask('Remettre les tâches d\'exemple ?', demo)}>Remettre les tâches d'exemple <ChevronRight size={17} /></button>
        <button className="act rouge" onClick={() => ask('Effacer toutes les tâches ?', [])}>Tout effacer <ChevronRight size={17} /></button>
      </div>
    </div>
  )
}

/* ---------------- mobile ---------------- */
const Ring = ({ p, size = 66 }) => {
  const r = (size - 8) / 2, C = 2 * Math.PI * r
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} /><circle className="on" cx={size / 2} cy={size / 2} r={r} strokeDasharray={C} strokeDashoffset={C * (1 - p / 100)} />
    </svg>)
}

function Mobile(c) {
  const { tasks, view } = c
  const [find, setFind] = useState(false), [closed, setClosed] = useState({ done: true })
  const auj = jour()
  const head = (titre, sous) => (
    <header className="m-head">
      <span className="av">{(c.name || '?')[0].toUpperCase()}</span>
      <div><small>{sous}</small><b>{titre}</b></div>
      {view === 'board' && <button className="m-ib" onClick={() => { setFind(!find); c.setQ('') }} aria-label="Rechercher" aria-pressed={find}><Search size={19} /></button>}
    </header>)
  if (view === 'cal') return (
    <div className="m-screen">{head('Calendrier', fmt(c.sel, { weekday: 'long', day: 'numeric', month: 'long' }))}
      <div className="m-card"><MonthCal value={c.sel} onChange={c.setSel} marks={c.marks} /></div>
      <Section c={c} title={quand(c.sel)} list={tasks.filter(t => t.date === c.sel).sort(tri)} accent open /></div>)
  if (view === 'settings') return <div className="m-screen">{head('Réglages', 'Ton espace')}<SettingsView {...c} /></div>
  const L = c.shown, todo = L.filter(t => t.status !== 'done'), du = tasks.filter(t => t.date === auj), f = du.filter(t => t.status === 'done').length
  const p = du.length ? Math.round(f / du.length * 100) : 0
  const lundi = new Date(); lundi.setDate(lundi.getDate() - (lundi.getDay() + 6) % 7)
  const semaine = Array.from({ length: 7 }, (_, i) => { const d = new Date(lundi); d.setDate(lundi.getDate() + i); return d.toLocaleDateString('sv') })
  const S = [['today', "Aujourd'hui", todo.filter(t => t.date === auj)], ['late', 'En retard', todo.filter(t => t.date < auj)], ['next', 'À venir', todo.filter(t => t.date > auj)], ['done', 'Terminées', L.filter(t => t.status === 'done')]]
  return (
    <div className="m-screen">
      {head(c.name ? `Bonjour, ${c.name}` : 'Bonjour', fmt(auj, { weekday: 'long', day: 'numeric', month: 'long' }))}
      {find && <input className="m-search" autoFocus placeholder="Rechercher une tâche..." value={c.q} onChange={e => c.setQ(e.target.value)} />}
      <div className="m-hero">
        <div className="m-hero-top">
          <div><small>Aujourd'hui</small><b>{f} sur {du.length} terminée{f > 1 ? 's' : ''}</b>
            <p>{!du.length ? "Rien de prévu aujourd'hui." : p === 100 ? 'Tout est fait, bravo !' : 'Continue, tu avances bien.'}</p></div>
          <div className="ring-w"><Ring p={p} /><span>{p}%</span></div>
        </div>
        <div className="m-week">{semaine.map(d => (
          <button key={d} className={d === auj ? 'on' : ''} onClick={() => { c.setSel(d); c.setView('cal') }} aria-label={fmt(d, { weekday: 'long', day: 'numeric' })}>
            <small>{fmt(d, { weekday: 'short' }).slice(0, 3)}</small><b>{fmt(d, { day: 'numeric' })}</b>{c.marks.has(d) && <i />}
          </button>))}
        </div>
      </div>
      {S.map(([k, l, list]) => (k === 'today' || list.length > 0) &&
        <Section key={k} c={c} title={l} list={list} accent={k === 'today'} late={k === 'late'} open={!closed[k]} onFold={() => setClosed(x => ({ ...x, [k]: !x[k] }))} />)}
    </div>
  )
}

function MNav({ view, setView, onAdd, theme, toggleTheme, tags, addTag, delTag }) {
  const B = ([k, l, I]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)} aria-current={view === k ? 'page' : undefined}><I size={21} />{l}</button>
  return (
    <nav className="m-nav">
      {[['board', 'Tâches', LayoutGrid], ['cal', 'Agenda', CalendarDays]].map(B)}
      <button className="m-add" onClick={onAdd} aria-label="Nouvelle tâche"><Plus size={26} /></button>
      {B(['settings', 'Réglages', Settings])}
      <button onClick={toggleTheme} aria-label="Changer de thème">{theme === 'dark' ? <Sun size={21} /> : <Moon size={21} />}{theme === 'dark' ? 'Clair' : 'Sombre'}</button>
    </nav>)
}

function Section({ c, title, list, accent, late, open, onFold }) {
  return (
    <section className="m-sec">
      <button className={'m-sec-h' + (accent ? ' a' : late ? ' r' : '')} onClick={onFold} aria-expanded={open} disabled={!onFold}>
        {title}<span>{list.length}</span>{onFold && <ChevronDown size={18} className={open ? '' : 'rot'} />}
      </button>
      {open && (list.length ? <div className="m-list">{list.map(t => <MItem key={t.id} t={t} c={c} />)}</div> : <p className="vide">Rien ici. Profite !</p>)}
    </section>
  )
}

function MItem({ t, c }) {
  const n = t.subs.filter(s => s.done).length, done = t.status === 'done', late = !done && t.date < jour()
  return (
    <div className={'m-item' + (done ? ' fini' : '')} style={{ '--tc': couleur(t.tag) }}>
      <Check on={done} onClick={() => c.toggle(t)} label="Terminée" />
      <button className="m-body" onClick={() => c.setDetail(t.id)}>
        <b>{t.title}</b>
        <span className="chips"><span className={'due' + (late ? ' late' : '')}>{quand(t.date)} · {t.time}</span>{t.subs.length > 0 && <span><ListChecks size={14} /> {n}/{t.subs.length}</span>}<Hash tag={t.tag} /></span>
      </button>
      {!done && t.subs.length > 0 && <div className="m-subs">{t.subs.map(s => (
        <label key={s.id}><Check on={s.done} label={s.t} onClick={() => c.patch(t.id, { subs: t.subs.map(x => x.id === s.id ? { ...x, done: !x.done } : x) })} /><span className={s.done ? 'barre' : ''}>{s.t}</span></label>))}</div>}
    </div>
  )
}
