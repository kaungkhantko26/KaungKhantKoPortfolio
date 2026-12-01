import { motion } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

type Shot = { src: string; label: string; wide?: [number, number] };
type Panel = { caption: string; tone: 'red' | 'platinum' | 'paper'; shots: Shot[] };
type Chapter = { id: string; title: string; lead: string; body?: string; panels: Panel[] };

const phone = (name: string, label: string): Shot => ({ src: `/donato/${name}.webp`, label });

const chapters: Chapter[] = [
  { id: 'donato-overview', title: 'Overview', lead: 'One app, two sides of the classroom.',
    body: 'Design students in Yangon juggle pricey classes, English-only tutorials and fixed timetables. Instructors juggle uploads, updates and progress across too many tools. The Donato app puts both in one place.',
    panels: [{ caption: 'Home, courses and lessons', tone: 'red', shots: [phone('home', 'Student home'), phone('courses', 'Explore courses'), phone('lessons', 'Course lessons')] }] },
  { id: 'donato-research', title: 'Research', lead: 'A learner and a teacher.',
    panels: [{ caption: 'User personas', tone: 'paper', shots: [{ src: '/donato/personas.webp', label: 'Personas for Hnin, a student, and Aung, an instructor', wide: [2000, 1261] }] }] },
  { id: 'donato-ux', title: 'UX design', lead: 'Pick a role, get your own path.',
    body: 'After sign-in the app splits by role. Students explore, enroll, learn and track. Instructors create, upload, preview and publish. Both keep the same four tabs: Home, Courses, News and Profile.',
    panels: [
      { caption: 'Information architecture', tone: 'paper', shots: [{ src: '/donato/ia.webp', label: 'Information architecture split into student and instructor dashboards', wide: [2200, 1348] }] },
      { caption: 'User flow', tone: 'paper', shots: [{ src: '/donato/flow.webp', label: 'User flow from opening the app to finishing or publishing a course', wide: [1800, 1753] }] },
    ] },
  { id: 'donato-wireframes', title: 'Wireframes', lead: 'Grey first. Red later.',
    panels: [{ caption: 'Home, courses, lessons and profile', tone: 'platinum', shots: [phone('wf-home', 'Home wireframe'), phone('wf-courses', 'Explore courses wireframe'), phone('wf-lessons', 'Course lessons wireframe'), phone('wf-profile', 'Profile wireframe')] }] },
  { id: 'donato-ui', title: 'UI design', lead: 'Three colors doing all the work.',
    body: 'Radial red marks the action, charcoal carries course cards and platinum keeps controls quiet. Headlines use Diamante.',
    panels: [] },
  { id: 'donato-screens', title: 'Key screens', lead: 'The finished interface.',
    panels: [
      { caption: 'Sign-in and verification', tone: 'red', shots: [phone('signin', 'Email sign-in'), phone('otp', 'One-time code')] },
      { caption: 'Student and instructor home', tone: 'red', shots: [phone('home', 'Student home'), phone('instructor', 'Instructor home')] },
      { caption: 'News and events', tone: 'red', shots: [phone('news', 'News and updates'), phone('event', 'Event details')] },
      { caption: 'Profile and payment', tone: 'red', shots: [phone('profile', 'Profile'), phone('payment', 'Payment information')] },
    ] },
  { id: 'donato-outcome', title: 'Outcome', lead: 'Less hunting, more making.',
    body: "Today's class and progress sit at the top of Home. Lessons run in order with locked steps visible. Courses, certificates and learning hours live together in Profile.",
    panels: [] },
];

const swatches = [['Platinum', '#E2E2D9', '#111'], ['Radial red', '#FF355E', '#111'], ['Charcoal', '#1D1D1E', '#fff']] as const;

export default function DonatoCase() {
  const [current, setCurrent] = useState(chapters[0].id);
  const [shot, setShot] = useState<Shot | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const nav = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let queued = 0;
    const update = () => {
      queued = 0;
      const line = window.innerHeight * 0.35;
      let next = chapters[0].id;
      for (const c of chapters) {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= line) next = c.id;
      }
      setCurrent(next);
    };
    const queue = () => { if (!queued) queued = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
    return () => { window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); cancelAnimationFrame(queued); };
  }, []);

  useEffect(() => {
    const list = nav.current;
    const button = list?.querySelector<HTMLElement>('[aria-current]');
    if (list && button && list.scrollWidth > list.clientWidth) list.scrollTo({ left: button.offsetLeft - list.offsetLeft - 24 });
  }, [current]);

  const jump = (id: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    document.getElementById(`${id}-title`)?.focus({ preventScroll: true });
  };
  const open = (s: Shot) => { setShot(s); dialog.current?.showModal(); };

  return <div id="donato-case" className="page donato-case">
    <section className="donato-hero"><div>
      <p>TEAM PROJECT / DONATO</p><h2>DONATO</h2>
      <p className="donato-intro">A mobile learning app for design courses in Myanmar, built for the people taking the class and the people teaching it.</p>
      <dl><div><dt>Programme</dt><dd>Donato Design</dd></div><div><dt>Role</dt><dd>Team member</dd></div><div><dt>Platform</dt><dd>iOS &amp; Android</dd></div><div><dt>Tools</dt><dd>Figma</dd></div></dl>
    </div><motion.img src="/donato/home.webp" alt="Donato student home screen" width={402} height={874} initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} /></section>

    <div className="donato-layout">
      <nav className="donato-nav" aria-label="Donato chapters"><small>CHAPTERS</small><ol ref={nav}>{chapters.map(c => <li key={c.id}><button type="button" aria-current={current === c.id ? 'true' : undefined} onClick={() => jump(c.id)}>{c.title}</button></li>)}</ol></nav>
      <div>{chapters.map((c, i) => <section key={c.id} id={c.id} className="donato-chapter" aria-labelledby={`${c.id}-title`}>
        <header><span aria-hidden="true">0{i + 1}</span><div><h3 id={`${c.id}-title`} tabIndex={-1}>{c.title}</h3><p>{c.lead}</p></div></header>
        {c.body && <p className="donato-body">{c.body}</p>}
        {c.id === 'donato-research' && <div className="donato-notes"><article><b>Hnin, 21 · student</b><p>Needs short beginner lessons between classes, in Burmese, with a certificate at the end.</p></article><article><b>Aung, 32 · instructor</b><p>Needs simple publishing, real assignments and a clear view of student progress.</p></article></div>}
        {c.id === 'donato-ui' && <div className="donato-swatches">{swatches.map(([name, hex, ink]) => <div key={hex} style={{ background: hex, color: ink }}><b>{name}</b><code>{hex}</code></div>)}</div>}
        {c.panels.length > 0 && <div className="donato-stack">{c.panels.map((p, n) => <figure key={p.caption} className={`donato-panel ${p.tone}`} style={{ '--i': n } as CSSProperties}>
          <figcaption><span>{p.caption}</span><code>{n + 1}/{c.panels.length}</code></figcaption>
          <div className="donato-shots">{p.shots.map(s => <button key={s.src} type="button" className={s.wide ? 'wide' : 'phone'} onClick={() => open(s)} aria-label={`Enlarge: ${s.label}`}><img src={s.src} alt={s.label} width={s.wide?.[0] ?? 402} height={s.wide?.[1] ?? 874} loading="lazy" decoding="async" /></button>)}</div>
        </figure>)}</div>}
        {c.id === 'donato-outcome' && <p className="donato-credit">Donato was a team project. Htet Aung Hlaing has also published a case study of it. <a href="https://htetaunghlaing.design/#work-donato" target="_blank" rel="noreferrer">Read their case study <ExternalLink aria-hidden="true" /></a></p>}
      </section>)}</div>
    </div>

    <dialog ref={dialog} className="donato-dialog" aria-label={shot?.label ?? 'Enlarged image'} onClose={() => setShot(null)} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <button type="button" className="lb-close" onClick={() => dialog.current?.close()} aria-label="Close"><X /></button>
      {shot && <img className={shot.wide ? 'wide' : ''} src={shot.src} alt={shot.label} />}
    </dialog>
  </div>;
}
