import { motion } from 'framer-motion';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

export type CaseId = 'austonian-hub' | 'pyan-thone' | 'donato-case';
export const isCaseId = (id: string): id is CaseId => cases.some(c => c.id === id);
const OPEN_CASE = 'portfolio:open-case';
export const openCase = (id: CaseId) => window.dispatchEvent(new CustomEvent<CaseId>(OPEN_CASE, { detail: id }));

const cases: { id: CaseId; no: string; title: string; tag: string; text: string; img: string; color: string; tall?: boolean }[] = [
  { id: 'austonian-hub', no: '01', title: 'AUSTONIAN HUB', tag: 'UI/UX case study', text: 'One mobile hub for the whole student day.', img: '/austonian/home.png', color: '#F6C445', tall: true },
  { id: 'pyan-thone', no: '02', title: 'PYAN THONE', tag: 'Hackathon case study', text: 'A second-hand marketplace you can trust.', img: '/pyan-thone/logo.webp', color: '#c9ef7a' },
  { id: 'donato-case', no: '03', title: 'DONATO', tag: 'Team UI/UX case study', text: 'A learning app for design students and instructors.', img: '/donato/home.webp', color: '#ffb3d1', tall: true },
];

function fromLocation(): CaseId | null {
  const hint = (location.hash.slice(1) || location.pathname).toLowerCase();
  if (/donato-|design\/donato/.test(hint)) return 'donato-case';
  if (/austonian/.test(hint)) return 'austonian-hub';
  if (/pyan|cursor-ai/.test(hint)) return 'pyan-thone';
  return null;
}

const toTop = (id: string) => setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }), 60);

export default function CaseStudies({ heading, studies }: { heading: ReactNode; studies: Record<CaseId, ReactNode> }) {
  const [selected, setSelected] = useState<CaseId | null>(fromLocation);
  const [front, setFront] = useState<CaseId>(() => fromLocation() ?? 'austonian-hub');

  useEffect(() => {
    const show = (e: Event) => { const id = (e as CustomEvent<CaseId>).detail; setSelected(id); setFront(id); };
    const onHash = () => { const id = fromLocation(); if (id) { setSelected(id); setFront(id); } };
    window.addEventListener(OPEN_CASE, show);
    window.addEventListener('hashchange', onHash);
    return () => { window.removeEventListener(OPEN_CASE, show); window.removeEventListener('hashchange', onHash); };
  }, []);

  const pick = (id: CaseId) => { setSelected(id); setFront(id); history.replaceState(null, '', `/#${id}`); toTop(id); };
  const choose = () => { setSelected(null); history.replaceState(null, '', '/#case-studies'); toTop('case-studies'); };
  const others = cases.filter(c => c.id !== selected);

  return <div id="case-studies" className="case-studies">
    <section className="section blue case-picker">
      {heading}
      <div className="case-deck">{cases.map((c, i) => <motion.button key={c.id} type="button" className={`case-card${front === c.id ? ' front' : ''}`} style={{ '--k': c.color, '--r': `${(i - 1) * 3}deg` } as CSSProperties} aria-pressed={selected === c.id} onMouseEnter={() => setFront(c.id)} onFocus={() => setFront(c.id)} onClick={() => pick(c.id)} whileTap={{ scale: .98 }}>
        <img src={c.img} alt="" className={c.tall ? 'tall' : ''} loading="lazy" />
        <span className="case-card-copy"><small>{c.no} · {c.tag}</small><b>{c.title}</b><span>{c.text}</span><em>{selected === c.id ? 'OPEN NOW' : 'OPEN'} <ArrowRight aria-hidden="true" /></em></span>
      </motion.button>)}</div>
    </section>
    {selected && <>
      {studies[selected]}
      <nav className="case-again" aria-label="Choose another case study"><button type="button" onClick={choose}><ArrowUp aria-hidden="true" /> Back to the stack</button>{others.map(c => <button key={c.id} type="button" className="next" onClick={() => pick(c.id)}>Read {c.title} <ArrowRight aria-hidden="true" /></button>)}</nav>
    </>}
  </div>;
}
