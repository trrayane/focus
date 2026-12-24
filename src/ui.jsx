import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check as Ok, ChevronLeft, ChevronRight, Clock, Tag, Trash2, Plus, X, Pencil, ListChecks, ListTodo, CalendarDays, ChevronDown, SlidersHorizontal, Layers } from 'lucide-react'
import { TAGS, PALETTE, couleur, COLS, iso, jour, fmt, quand, uid } from './data.js'

export const Check = ({ on, onClick, label }) => (
  <button type="button" className={'check' + (on ? ' on' : '')} onClick={onClick} aria-pressed={on} aria-label={label}>
    <Ok size={13} strokeWidth={3} />
  </button>
)

export const Hash = ({ tag }) => tag && <span className="hash" style={{ '--tc': couleur(tag) }}>#{tag}</span>

export const Dots = ({ p }) => (
  <div className="dots" role="img" aria-label={`${p} % fait`}>
    {Array.from({ length: 14 }, (_, i) => <i key={i} className={i < Math.round(p / 100 * 14) ? 'on' : ''} />)}
  </div>
)

const JOURS = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di']
export function MonthCal({ value, onChange, marks = new Set() }) {
  const [m, setM] = useState(() => new Date(value + 'T12:00'))
  useEffect(() => { setM(new Date(value + 'T12:00')) }, [value])
  const y = m.getFullYear(), mo = m.getMonth(), first = new Date(y, mo, 1), start = (first.getDay() + 6) % 7
  const cells = Array.from({ length: 42 }, (_, i) => new Date(y, mo, 1 - start + i))
  const titre = first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
  return (
    <div className="cal">
      <div className="cal-head">
        <b>{titre[0].toUpperCase() + titre.slice(1)}</b>
        <button type="button" onClick={() => setM(new Date(y, mo - 1, 1))} aria-label="Mois précédent"><ChevronLeft size={18} /></button>
        <button type="button" onClick={() => setM(new Date(y, mo + 1, 1))} aria-label="Mois suivant"><ChevronRight size={18} /></button>
      </div>
      <div className="cal-grid">
        {JOURS.map(j => <span key={j} className="cal-j">{j}</span>)}
        {cells.map(d => {
          const k = iso(d)
          return (
            <button type="button" key={k} onClick={() => onChange(k)} aria-pressed={k === value}
              className={[d.getMonth() !== mo && 'out', k === value && 'sel', k === jour() && 'auj', marks.has(k) && 'mark'].filter(Boolean).join(' ')}>
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const Field = ({ icon: I, label, children }) => <section className="fgroup"><p className="f-lab"><I size={15} />{label}</p>{children}</section>

// Ajout / modification : plein écran sur mobile, fenêtre au centre sur ordinateur
export function TaskForm({ init, onSave, onClose, onDelete, onAddTag, wide }) {
  const [f, setF] = useState(() => ({ title: '', note: '', tag: Object.keys(TAGS)[0] || '', status: 'todo', date: jour(), time: '09:00', subs: [], ...init }))
  const [sub, setSub] = useState(''), [err, setErr] = useState(''), [cal, setCal] = useState(false)
  const titreRef = useRef(null)
  const set = p => setF(x => ({ ...x, ...p }))
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [onClose])
  const addSub = () => { if (sub.trim()) { set({ subs: [...f.subs, { id: uid(), t: sub.trim(), done: false }] }); setSub('') } }
  const submit = e => { e.preventDefault(); if (!f.title.trim()) { setErr('Donne un titre à ta tâche.'); titreRef.current.focus(); return } onSave({ ...f, title: f.title.trim(), note: f.note.trim() }) }
  const autre = f.date !== jour() && f.date !== jour(1), fait = f.subs.filter(s => s.done).length
  const titre = init?.id ? 'Modifier la tâche' : 'Nouvelle tâche'
  return (
    <div className={'sheet-wrap' + (wide ? ' modal' : '')} onClick={e => e.target === e.currentTarget && onClose()}>
      <form className="sheet" onSubmit={submit} role="dialog" aria-modal="true" aria-label={titre}>
        <header className="sheet-top">
          <button type="button" onClick={onClose} aria-label="Fermer">{wide ? <X size={20} /> : <ArrowLeft size={20} />}</button>
          <div><h2>{titre}</h2><small>{fmt(f.date, { weekday: 'long', day: 'numeric', month: 'long' })} · {f.time}</small></div>
          {onDelete ? <button type="button" onClick={onDelete} aria-label="Supprimer la tâche"><Trash2 size={18} /></button> : <span />}
        </header>
        <div className="sheet-body">
          <section className="fgroup">
            <input ref={titreRef} className="f-title" autoFocus={wide} placeholder="Que dois-tu faire ?" value={f.title} maxLength={80} aria-label="Titre"
              onChange={e => { set({ title: e.target.value }); setErr('') }} />
            <textarea className="f-note" placeholder="Ajouter une description..." rows={2} value={f.note} maxLength={200} aria-label="Description" onChange={e => set({ note: e.target.value })} />
            {err && <p className="err" role="alert">{err}</p>}
          </section>

          <Field icon={CalendarDays} label="Quand">
            <div className="pills">
              <button type="button" className={'pill' + (f.date === jour() ? ' on' : '')} aria-pressed={f.date === jour()} onClick={() => { set({ date: jour() }); setCal(false) }}>Aujourd'hui</button>
              <button type="button" className={'pill' + (f.date === jour(1) ? ' on' : '')} aria-pressed={f.date === jour(1)} onClick={() => { set({ date: jour(1) }); setCal(false) }}>Demain</button>
              <button type="button" className={'pill' + (autre ? ' on' : '')} aria-expanded={cal} onClick={() => setCal(!cal)}>
                {autre ? fmt(f.date, { day: 'numeric', month: 'short' }) : 'Autre date'}<ChevronDown size={15} className={cal ? 'rot180' : ''} /></button>
              <label className="pill time"><Clock size={15} /><input type="time" value={f.time} aria-label="Heure" onChange={e => set({ time: e.target.value || '09:00' })} /></label>
            </div>
            {cal && <div className="f-cal"><MonthCal value={f.date} onChange={d => { set({ date: d }); setCal(false) }} /></div>}
          </Field>

          <Field icon={Tag} label="Étiquette">
            <div className="pills">
              {Object.keys(TAGS).map(t => (
                <button type="button" key={t} className={'pill tagp' + (f.tag === t ? ' on' : '')} style={{ '--tc': couleur(t) }} aria-pressed={f.tag === t} onClick={() => set({ tag: t })}>
                  <i />{t}</button>))}
              <NewTag chip onAdd={(n, c) => { onAddTag(n, c); set({ tag: n }) }} />
            </div>
          </Field>

          <Field icon={ListTodo} label="Colonne">
            <div className="seg">{COLS.map(([k, l]) => <button type="button" key={k} className={f.status === k ? 'on' : ''} aria-pressed={f.status === k} onClick={() => set({ status: k })}>{l}</button>)}</div>
          </Field>

          <Field icon={ListChecks} label={'Sous-tâches' + (f.subs.length ? ` · ${fait}/${f.subs.length}` : '')}>
            {f.subs.map(s => (
              <div className="sub" key={s.id}>
                <Check on={s.done} label={s.t} onClick={() => set({ subs: f.subs.map(x => x.id === s.id ? { ...x, done: !x.done } : x) })} />
                <span className={s.done ? 'barre' : ''}>{s.t}</span>
                <button type="button" onClick={() => set({ subs: f.subs.filter(x => x.id !== s.id) })} aria-label={'Retirer ' + s.t}><X size={15} /></button>
              </div>))}
            <div className="sub add"><Plus size={18} /><input placeholder="Ajouter une sous-tâche" value={sub} aria-label="Nouvelle sous-tâche"
              onChange={e => setSub(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSub() } }} onBlur={addSub} /></div>
          </Field>
        </div>
        <footer className="sheet-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-g" type="submit">{init?.id ? 'Enregistrer' : 'Créer la tâche'}</button>
        </footer>
      </form>
    </div>
  )
}

// Détail d'une tâche (mobile)
export function Detail({ t, onBack, onEdit, onPatch, onDelete }) {
  const n = t.subs.filter(s => s.done).length
  return (
    <div className="m-screen">
      <header className="m-top"><button onClick={onBack} aria-label="Retour"><ArrowLeft size={20} /></button><span /><button onClick={onEdit} aria-label="Modifier"><Pencil size={18} /></button></header>
      <p className="m-hello">Tâche</p>
      <h1 className="d-title">{t.title}</h1>
      <div className="chips"><span className="chip g">{quand(t.date)}</span><span>{t.time}</span>{t.subs.length > 0 && <span><ListChecks size={14} /> {n}/{t.subs.length}</span>}<Hash tag={t.tag} /></div>
      {t.note && <><p className="lab">Description</p><p className="d-note">{t.note}</p></>}
      {t.subs.length > 0 && <><p className="lab">Sous-tâches</p><div className="d-subs">{t.subs.map(s => (
        <label key={s.id}><Check on={s.done} label={s.t} onClick={() => onPatch({ subs: t.subs.map(x => x.id === s.id ? { ...x, done: !x.done } : x) })} /><span className={s.done ? 'barre' : ''}>{s.t}</span></label>))}</div></>}
      <p className="lab">Statut</p>
      <div className="seg">{COLS.map(([k, l]) => <button key={k} className={t.status === k ? 'on' : ''} onClick={() => onPatch({ status: k })}>{l}</button>)}</div>
      <button className="btn-del" onClick={onDelete}><Trash2 size={16} /> Supprimer la tâche</button>
    </div>
  )
}

// Menu d'étiquettes (remplace la liste déroulante native)
export function TagMenu({ value, onChange, tasks }) {
  const [open, setOpen] = useState(false), ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const f = e => !ref.current.contains(e.target) && setOpen(false), k = e => e.key === 'Escape' && setOpen(false)
    addEventListener('mousedown', f); addEventListener('keydown', k)
    return () => { removeEventListener('mousedown', f); removeEventListener('keydown', k) }
  }, [open])
  const items = [['', 'Toutes les étiquettes', tasks.length], ...Object.keys(TAGS).map(t => [t, t, tasks.filter(x => x.tag === t).length])]
  return (
    <div className="tmenu" ref={ref}>
      <button className={'btn-o' + (value ? ' actif' : '')} onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open}>
        {value ? <i className="pt" style={{ background: couleur(value) }} /> : <SlidersHorizontal size={16} />}
        {value ? '#' + value : 'Étiquettes'}<ChevronDown size={16} className={open ? 'rot180' : ''} />
      </button>
      {open && (
        <div className="tmenu-list" role="listbox" aria-label="Filtrer par étiquette">
          {items.map(([k, l, n]) => (
            <button key={k} role="option" aria-selected={k === value} className={k === value ? 'on' : ''} onClick={() => { onChange(k); setOpen(false) }}>
              {k ? <span className="tdot hash" style={{ '--tc': couleur(k) }}>#</span> : <span className="tdot"><Layers size={14} /></span>}
              <span>{l}</span><em>{n}</em>{k === value && <Ok size={15} className="ok" />}
            </button>))}
        </div>)}
    </div>
  )
}

// Création d'une étiquette : nom + couleur
export function NewTag({ onAdd, chip }) {
  const [open, setOpen] = useState(false), [nom, setNom] = useState(''), [c, setC] = useState(PALETTE[2]), [err, setErr] = useState('')
  const ok = () => {
    const n = nom.trim().replace(/^#+/, '')
    if (!n) return setErr('Donne un nom à l\'étiquette.')
    if (Object.keys(TAGS).some(t => t.toLowerCase() === n.toLowerCase())) return setErr('Cette étiquette existe déjà.')
    onAdd(n, c); setNom(''); setErr(''); setOpen(false)
  }
  if (!open) return <button type="button" className={chip ? 'pill add' : 'newtag-b'} onClick={() => setOpen(true)}><Plus size={15} /> {chip ? 'Nouvelle' : 'Nouvelle étiquette'}</button>
  return (
    <div className="newtag">
      <input autoFocus maxLength={16} placeholder="Nom de l'étiquette" value={nom} aria-label="Nom de l'étiquette"
        onChange={e => { setNom(e.target.value); setErr('') }}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); ok() } if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) } }} />
      <div className="sw">{PALETTE.map(x => <button type="button" key={x} style={{ background: x }} className={x === c ? 'on' : ''} onClick={() => setC(x)} aria-label={'Couleur ' + x} aria-pressed={x === c} />)}</div>
      {nom.trim() && <span className="hash" style={{ '--tc': c }}>#{nom.trim().replace(/^#+/, '')}</span>}
      {err && <p className="err">{err}</p>}
      <div className="newtag-a"><button type="button" onClick={() => setOpen(false)}>Annuler</button><button type="button" className="btn-g sm" onClick={ok}>Ajouter</button></div>
    </div>
  )
}
