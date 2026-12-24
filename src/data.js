import { useEffect, useState } from 'react'

export const DEF_TAGS = { Travail: '#0e93a3', Perso: '#d4567c', Études: '#8b6cc0', Design: '#d27428', Dev: '#3a7ad6' }
export const PALETTE = ['#0e93a3', '#3a7ad6', '#6a5cf6', '#8b6cc0', '#d4567c', '#e5484d', '#d27428', '#c99400', '#5f8d1e', '#64748b']
// shortcut: objet partagé, recopié depuis l'état d'App à chaque rendu (évite de passer les étiquettes partout)
export const TAGS = { ...DEF_TAGS }
export const couleur = t => TAGS[t] || '#8a90a0'
export const COLS = [['todo', 'À faire'], ['doing', 'En cours'], ['done', 'Terminé']]

export const iso = d => d.toLocaleDateString('sv')
export const jour = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d) }
export const fmt = (d, o) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', o)
export const quand = d => d === jour() ? "Aujourd'hui" : d === jour(1) ? 'Demain' : d === jour(-1) ? 'Hier' : fmt(d, { day: 'numeric', month: 'short' })
export const prog = t => t.subs.length ? Math.round(t.subs.filter(s => s.done).length / t.subs.length * 100) : t.status === 'done' ? 100 : 0
export const tri = (a, b) => (a.date + a.time).localeCompare(b.date + b.time)

let n = 0
export const uid = () => Date.now().toString(36) + (n++)
const subs = (...l) => l.map(x => ({ id: uid(), t: x.replace(/^\+/, ''), done: x[0] === '+' }))

export const demo = () => [
  ['Préparer la réunion produit', 'Envoyer l\'ordre du jour avant midi.', 'Travail', 'todo', 0, '08:00', subs('Ordre du jour', '+Slides')],
  ['Faire un moodboard d\'inspirations', 'Pour le projet Behance de la semaine.', 'Design', 'todo', 0, '16:00', []],
  ['Réviser le chapitre 3 d\'algo', 'Récurrences et théorème maître.', 'Études', 'todo', 1, '09:00', subs('Résumé', 'Exercices')],
  ['Rendez-vous chez le dentiste', 'Contrôle mensuel.', 'Perso', 'todo', 3, '14:00', []],
  ['Étude de cas : site de bougies', 'Problème → solution → résultat.', 'Design', 'doing', 0, '12:00', subs('+Recherche', '+Plan', '+Maquette', 'Rédaction')],
  ['Nettoyer le design system', 'Corriger les écarts de couleurs et d\'espacements.', 'Dev', 'doing', 2, '12:00', subs('+Couleurs', '+Typographie', 'Composants')],
  ['Appeler Sami pour son anniversaire', 'Penser aux ballons et au gâteau.', 'Perso', 'done', -1, '20:00', []],
  ['Créer des composants réutilisables', 'Garder la même typo et les mêmes couleurs.', 'Travail', 'done', -2, '16:00', subs('+Boutons', '+Cartes')],
].map(([title, note, tag, status, j, time, s]) => ({ id: uid(), title, note, tag, status, date: jour(j), time, subs: s }))

export function useLocal(key, init) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); if (s != null) return JSON.parse(s) } catch { /* stockage indisponible */ }
    return typeof init === 'function' ? init() : init
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* idem */ } }, [key, v])
  return [v, setV]
}

export function useWide() {
  const q = '(min-width: 900px)'
  const [w, setW] = useState(() => matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q), f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return w
}
