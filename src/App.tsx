import { AnimatePresence, MotionConfig, animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ExternalLink, Github, Linkedin, Mail, Menu, Star, X } from 'lucide-react';
import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { tools } from './data/skills';
import { certifications, profile } from './data/profile';
// suYetPieces is generated from the linked Figma file by scripts/sync-su-yet.mjs.
import { suYetPieces } from './data/suYet';
import { useGitHub } from './lib/github';

const Lanyard = lazy(() => import('./three/Lanyard'));
const HeroScene = lazy(() => import('./three/HeroScene'));
const SkillsOrbit = lazy(() => import('./three/SkillsOrbit'));

class SceneGuard extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children; }
}

const credentialBadges = [
  { variant: 'hackerrank' as const, holderName: profile.name, cardLabel: 'HackerRank Orchestrate · October 2026', accent: '#39d353' },
  { variant: 'cursor' as const, holderName: profile.name, cardLabel: 'Cursor AI Hackathon Myanmar · Builder', accent: '#f8c900' },
  { variant: 'hackathon' as const, holderName: profile.name, cardLabel: "Shy's Space Hackathon · Team NexSpace", accent: '#d6336c', hackathon: { event: "Shy's Space Hackathon", team: 'NexSpace', accent: '#d6336c' } },
  { variant: 'hackathon' as const, holderName: profile.name, cardLabel: "Let's Tech Club Hackathon · Team Swal Mal", accent: '#9b5de5', hackathon: { event: "Let's Tech Club Hackathon", team: 'Swal Mal', accent: '#9b5de5' } },
];

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const fadeUp = { hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };
const inViewOnce = { once: true, margin: '-10%' } as const;

function StaggerGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={stagger} initial="hidden" whileInView="show" viewport={inViewOnce}>{children}</motion.div>;
}

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, inViewOnce);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView || value <= 0) { setShown(value); return; }
    const controls = animate(0, value, { duration: 1.1, ease: EASE, onUpdate: v => setShown(Math.round(v)) });
    // Failsafe: always land on the real value even if the animation never runs.
    const snap = setTimeout(() => setShown(value), 1600);
    return () => { controls.stop(); clearTimeout(snap); };
  }, [inView, value]);
  return <span ref={ref}>{shown}{suffix}</span>;
}

type RoutePath = '/' | '/skills' | '/design' | '/developer' | '/case-study/austonian-hub' | '/case-study/cursor-ai-hackathon' | '/design/su-yet-designs' | '/credentials' | '/contact';

const sectionFor: Record<RoutePath, string> = {
  '/': 'home', '/skills': 'skills', '/design': 'design', '/developer': 'developer',
  '/case-study/austonian-hub': 'austonian-hub', '/case-study/cursor-ai-hackathon': 'pyan-thone',
  '/design/su-yet-designs': 'su-yet', '/credentials': 'credentials', '/contact': 'contact',
};

const colors = ['#06245f', '#f8c900', '#f7f3ec', '#eef2f7', '#d94a4a'];
const screens = [
  ['Home', '/austonian/home.png', 'Priority-first dashboard'],
  ['Card', '/austonian/card.png', 'Identity and student access'],
  ['Jobs', '/austonian/jobs.png', 'Relevant career discovery'],
  ['Class', '/austonian/class.png', 'Schedule and deadlines'],
  ['Feed', '/austonian/feed.png', 'Contextual campus updates'],
  ['Settings', '/austonian/settings.png', 'Account and preferences'],
] as const;
const wireframes = screens.map(([name], index) => [name, `/austonian/lf-${['home','card','jobs','class','feed','settings'][index]}.png`] as const);


function go(path: RoutePath) {
  const id = sectionFor[path];
  const el = document.getElementById(id);
  if (!el) return;
  history.replaceState(null, '', path === '/' ? '/' : `/#${id}`);
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const SPRING = { type: 'spring' as const, stiffness: 150, damping: 15 };

function Roll({ text, delay = 0 }: { text: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-5%' });
  let n = 0;
  return <span ref={ref} aria-label={text}>{text.split(' ').map((word, wi) => <span key={wi} className="roll-word" aria-hidden="true">{[...word].map((ch, ci) => <motion.i key={ci} initial={false} animate={inView ? { y: 0, opacity: 1 } : { y: '110%', opacity: 0 }} transition={{ ...SPRING, delay: delay + (n++) * 0.025 }}>{ch}</motion.i>)}{'\u00a0'}</span>)}</span>;
}

function Magnetic({ children }: { children: ReactNode }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 15 }), sy = useSpring(y, { stiffness: 150, damping: 15 });
  return <motion.span className="magnetic" style={{ x: sx, y: sy }}
    onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.3); y.set((e.clientY - r.top - r.height / 2) * 0.3); }}
    onMouseLeave={() => { x.set(0); y.set(0); }}>{children}</motion.span>;
}

function FlowFill() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 60%'] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 150, damping: 15 });
  return <div ref={ref} className="flow-fill" aria-hidden="true"><motion.i style={{ scaleX }} /></div>;
}

const deskKeys: [string, RoutePath, string, string][] = [
  ['DESIGN', '/design', '#F6C445', '> opening design.app ... 12 posters, 1 case study. ok'],
  ['CODE', '/developer', '#ffffff', '> git log --oneline ... 32 repos, mostly shipped. ok'],
  ['SKILLS', '/skills', '#ff8a3d', '> ls ~/toolkit ... claude codex framer figma ps ai notion'],
  ['WORK', '/case-study/austonian-hub', '#ff9ec4', '> cat all-projects.txt ... go on, have a look'],
  ['SAY HI', '/contact', '#b8e35a', '> mail kaung ... he replies fast. promise.'],
];

function Desk() {
  const [msg, setMsg] = useState("> hello, i'm kaung.\n> i draw the thing, then i code the thing.\n> press a key. any key. (not the red one, there is no red one)");
  return <motion.div className="desk" initial={{ y: 40, opacity: 0, rotate: -8 }} animate={{ y: 0, opacity: 1, rotate: -3 }} transition={{ ...SPRING, delay: .3 }}>
    <div className="sticky">psst — keys work as nav!</div>
    <div className="desk-term"><header><i /><i /><i />kaung.exe</header><pre>{msg}</pre></div>
    <div className="desk-keys" role="navigation" aria-label="Quick navigation">{deskKeys.map(([label, path, color, line]) => <motion.button key={label} className="key" style={{ '--k': color } as React.CSSProperties}
      initial={{ y: 0, boxShadow: '0 6px 0 #111' }} whileHover={{ y: -2, boxShadow: '0 8px 0 #111' }} whileTap={{ y: 6, boxShadow: '0 0px 0 #111' }} transition={SPRING}
      onMouseEnter={() => setMsg(line)} onFocus={() => setMsg(line)} onClick={() => { setMsg(line); setTimeout(() => go(path), 260); }}>{label}</motion.button>)}</div>
    <div className="sticker">INSERT COIN</div>
  </motion.div>;
}

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8%' }} transition={{ duration: .7, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

const navItems: [string, RoutePath, string[]][] = [
  ['Home', '/', ['home']], ['Skills', '/skills', ['skills']], ['Design', '/design', ['design', 'su-yet']],
  ['Developer', '/developer', ['developer']], ['Case studies', '/case-study/austonian-hub', ['austonian-hub', 'pyan-thone', 'all-projects']], ['Contact', '/contact', ['credentials', 'contact']],
];

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  useEffect(() => {
    const ids = navItems.flatMap(i => i[2]);
    const io = new IntersectionObserver(entries => {
      const hit = entries.filter(e => e.isIntersecting).sort((x, y) => y.intersectionRatio - x.intersectionRatio)[0];
      if (hit) setCurrent(hit.target.id);
    }, { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.01] });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  const isActive = (ids: string[]) => ids.includes(current);
  return <>
    <header className="site-header light">
      <button className="brand" onClick={() => go('/')} aria-label="Kaung Khant Ko portfolio home"><img src="/logo.png" alt="" width={28} height={28} className="brand-mark" />KAUNG KHANT KO / PORTFOLIO</button>
      <nav>{navItems.map(([label, path, ids]) => <button key={path} className={isActive(ids) ? 'active' : ''} onClick={() => go(path)}>{label}</button>)}</nav>
      <button className="menu-button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
    </header>
    <AnimatePresence>{open && <motion.div className="mobile-nav" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><button className="close" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>{navItems.map(([label, path], i) => <motion.button key={path} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * .06 }} onClick={() => { setOpen(false); go(path); }}>{label}</motion.button>)}</motion.div>}</AnimatePresence>
  </>;
}

function Footer({ label = 'PORTFOLIO / 2026' }: { label?: string }) {
  return <footer id="contact" className="connect"><div className="footer-intro"><h2>CONNECT WITH ME</h2><p>Available for design, development, and collaborative product work.</p></div><div className="contact-links"><Magnetic><a href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin /> LINKEDIN</a></Magnetic><Magnetic><a href={profile.github} target="_blank" rel="noreferrer"><Github /> GITHUB</a></Magnetic><Magnetic><a href={profile.website} target="_blank" rel="noreferrer"><ExternalLink /> WEBSITE</a></Magnetic><Magnetic><a href={`mailto:${profile.email}`}><Mail /> EMAIL</a></Magnetic></div><div className="footer-signoff"><strong>{label}</strong><small>KAUNG KHANT KO / 2026</small></div></footer>;
}

const introPanels = [
  { key: 'tl', exit: { x: '-100%', y: '-100%' } },
  { key: 'tr', exit: { x: '100%', y: '-100%' } },
  { key: 'bl', exit: { x: '-100%', y: '100%' } },
  { key: 'br', exit: { x: '100%', y: '100%' } },
] as const;

const shouldShowIntro = (() => {
  if (sessionStorage.getItem('intro-shown') || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  sessionStorage.setItem('intro-shown', '1');
  return true;
})();

function IntroWipe() {
  const [show, setShow] = useState(shouldShowIntro);
  const [phase, setPhase] = useState<'hold' | 'exit'>('hold');
  useEffect(() => {
    if (!show) return;
    const toExit = setTimeout(() => setPhase('exit'), 550);
    const toHide = setTimeout(() => setShow(false), 1580);
    return () => { clearTimeout(toExit); clearTimeout(toHide); };
  }, [show]);
  useEffect(() => {
    if (!show) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [show]);
  if (!show) return null;
  return <div className="intro-wipe" aria-hidden="true">
    {introPanels.map((p, i) => <motion.div key={p.key} className={`intro-panel ${p.key}`} animate={phase === 'exit' ? p.exit : { x: 0, y: 0 }} transition={{ duration: .75, delay: i * .07, ease: EASE }} />)}
    <motion.div className="intro-logo" initial={{ opacity: 0, scale: .7 }} animate={phase === 'exit' ? { opacity: 0, scale: .8 } : { opacity: 1, scale: 1 }} transition={{ duration: .4, ease: EASE }}><img src="/logo.png" alt="" width={72} height={72} /></motion.div>
  </div>;
}

function Landing() {
  return <section id="home" className="landing page"><IntroWipe /><div className="hero-3d" aria-hidden="true"><Suspense fallback={null}><SceneGuard><HeroScene /></SceneGuard></Suspense></div>
    <div className="landing-main">
      <div className="landing-copy"><span className="availability">● OPEN TO WEB + DESIGN ROLES</span><p className="kicker">CS STUDENT · JUNIOR GRAPHIC DESIGNER · YANGON</p>
        <h1 aria-label="Design it. Build it. Ship it."><Roll text="DESIGN IT." delay={.2} /><br /><Roll text="BUILD IT." delay={.5} /><br /><span className="hl"><Roll text="SHIP IT." delay={.8} /></span></h1>
        <p className="lead">I'm Kaung. I draw the thing, then I code the thing. Branding, UI/UX, full-stack apps and the odd security tool — made with care, shipped on time.</p></div>
      <Desk />
    </div>
  </section>;
}

function CredentialsLanyard() {
  return <section id="credentials" className="section credentials"><Reveal><SectionTitle index="—" eyebrow="EVENT CREDENTIALS" title="EARNED ON THE FLOOR, NOT IN THEORY." copy="Two real badges from two real events — drag a card to feel it swing." /></Reveal>
    <div className="lanyard-stage">
      <Suspense fallback={<div className="lanyard-fallback" />}>
        <Lanyard badges={credentialBadges} />
      </Suspense>
    </div>
    <div className="lanyard-caption"><span>HACKERRANK ORCHESTRATE · OCT 2026</span><span>CURSOR AI HACKATHON MYANMAR · BUILDER</span><span>SHY'S SPACE HACKATHON · NEXSPACE</span><span>LET'S TECH CLUB HACKATHON · SWAL MAL</span></div>
  </section>;
}

function SectionTitle({ index, eyebrow, title, copy }: { index: string; eyebrow: string; title: string; copy?: string }) {
  return <div className="section-heading"><span>{index} / {eyebrow}</span><h2><Roll text={title} /></h2>{copy && <p>{copy}</p>}</div>;
}

function DesignRoute() {
  const designCerts = certifications.filter(c => c.category === 'Design');
  return <div id="design" className="page design-route"><section className="route-hero design-hero"><div className="route-hero-inner"><motion.div className="hero-copy" variants={stagger} initial="hidden" animate="show"><motion.p variants={fadeUp}>KAUNG KHANT KO · GRAPHIC DESIGN</motion.p><motion.h1 variants={fadeUp}>I MAKE IDEAS<br />FEEL <em>VISIBLE.</em></motion.h1><motion.p variants={fadeUp}>Junior Graphic Designer and Auston College student creating branding, social media, packaging, posters, and thoughtful digital experiences.</motion.p><motion.span variants={fadeUp}>CLEAR HIERARCHY · ACCESSIBLE CONTRAST · REAL DATA</motion.span></motion.div><motion.div className="selected-card" initial={{ rotate: 3, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: .7, delay: .2, ease: [0.22, 1, 0.36, 1] }}><small>SELECTED WORK</small><div>FORM<br />MEETS<br />FEELING</div><b>2024–2026</b><p>BRANDING · UI/UX · ART DIRECTION</p></motion.div><small className="scroll-label">SCROLL TO EXPLORE</small></div></section>
    <section className="section cream about-section"><div className="about-intro"><Reveal><SectionTitle index="01" eyebrow="ABOUT ME" title="DESIGNING WITH HEAD + HEART." /></Reveal><Reveal><p className="big-copy">I’m a Creative Junior Graphic Designer and student at Auston College with skills across visual design, branding, programming, social media, packaging, and poster design. I combine technology and design to create effective digital solutions.</p></Reveal></div><StaggerGrid className="stat-grid"><motion.article variants={fadeUp}><strong><CountUp value={designCerts.length} /></strong><span>DESIGN CERTIFICATES</span></motion.article><motion.article variants={fadeUp}><strong><CountUp value={2} /></strong><span>RESEARCH-LED CASE STUDIES</span></motion.article><motion.article variants={fadeUp}><strong>TOOLKIT</strong><span>FIGMA · ILLUSTRATOR<br />PHOTOSHOP · AFTER EFFECTS<br />BRANDING · UI/UX · PACKAGING</span></motion.article></StaggerGrid><p className="strengths">Strengths: creative problem solving, responsible collaboration, visual storytelling, and bridging design with code.</p></section>
    <section className="section forest"><Reveal><SectionTitle index="02" eyebrow="SELECTED PROJECT" title="ONE REAL PROJECT. FULL DEPTH." /></Reveal><motion.article className="project-feature" whileHover={{ y: -5 }}><div className="project-images"><img src="/austonian/home.png" alt="Austonian Hub home screen" /><img src="/austonian/jobs.png" alt="Austonian Hub jobs screen" /></div><div><span>UI/UX CASE STUDY · GD 01</span><h3>AUSTONIAN HUB</h3><p>A single trusted place for the student day. Research, personas, information architecture, wireframes, high-fidelity UI, annotations, and mockups.</p><b>ROLE</b><strong>UI/UX DESIGNER + TEAM LEADER</strong><button className="pill gold" onClick={() => go('/case-study/austonian-hub')}>OPEN FULL CASE STUDY <ArrowRight /></button></div></motion.article></section>
    <section className="section sage"><Reveal><SectionTitle index="03" eyebrow="PRODUCT UI GALLERY" title="SCREEN BY SCREEN." /></Reveal><div className="phone-row">{screens.map(([name, src, note], i) => <motion.article key={name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06 }}><img src={src} alt={`${name} screen`} /><h3>{name}</h3><p>{note}</p></motion.article>)}</div></section>
    <section className="section blue"><Reveal><SectionTitle index="04" eyebrow="COLLECTION" title="SU YET DESIGNS." copy="A curated hall of editorial poster work for the SUYET publication—shown museum-style with wall labels and a full-size view." /></Reveal><motion.article className="project-feature" whileHover={{ y: -5 }}><div className="project-images su-yet-preview">{suYetPieces.slice(0, 3).map(p => <img key={p.no} src={p.src} alt={`${p.title} poster`} />)}</div><div><span>POSTER SERIES · {suYetPieces.length} WORK{suYetPieces.length === 1 ? '' : 'S'} · SYNCED FROM FIGMA</span><h3>SU YET DESIGNS</h3><p>Technology and privacy ideas as bold, bilingual visual essays—grey palette, one insistent red, English headline over Burmese body copy.</p><b>ROLE</b><strong>DESIGNER + ILLUSTRATOR</strong><button className="pill gold" onClick={() => go('/design/su-yet-designs')}>ENTER THE COLLECTION <ArrowRight /></button></div></motion.article></section>
    <section id="donato" className="section blue"><Reveal><SectionTitle index="05" eyebrow="PROGRAMME · DONATO DESIGN" title="LEARNING THE CRAFT AT DONATO." copy="A graphic design programme I took part in as a participant." /></Reveal><motion.article className="project-feature donato" whileHover={{ y: -5 }}><div className="donato-badge"><b>DONATO</b><i>DESIGN</i><small>PARTICIPANT · 2025</small></div><div><span>GRAPHIC DESIGN PROGRAMME · PARTICIPANT</span><h3>DONATO DESIGN</h3><p>I joined Donato Design as a participant and finished three courses: the Graphic Design Master Class, Master Adobe Photoshop and Master Adobe Illustrator. Certificates are below.</p><b>ROLE</b><strong>PARTICIPANT · GRAPHIC DESIGN</strong><a className="pill gold" href="https://htetaunghlaing.design/#work-donato" target="_blank" rel="noreferrer">SEE THE DONATO WORK <ExternalLink /></a></div></motion.article></section>
    <section className="section credentials"><Reveal><SectionTitle index="06" eyebrow="DESIGN CERTIFICATES" title="TRAINED TO MAKE. CURIOUS ENOUGH TO KEEP LEARNING." /></Reveal><StaggerGrid className="certificate-grid">{designCerts.map(c => <motion.article variants={fadeUp} key={c.title} whileHover={{ y: -6 }}><small>{c.issued}</small><h3>{c.title}</h3><p>{c.issuer}</p></motion.article>)}</StaggerGrid></section>
  </div>;
}

const programmingLanguages = ['Python', 'TypeScript', 'JavaScript', 'HTML / CSS'] as const;

function DeveloperRoute() {
  const gh = useGitHub();
  const stackLanguages = gh.languages.length ? gh.languages : [...programmingLanguages];
  return <div id="developer" className="page developer-route"><section className="route-hero developer-hero"><div className="route-hero-inner"><motion.div className="hero-copy" variants={stagger} initial="hidden" animate="show"><motion.p variants={fadeUp}>KAUNG KHANT KO · COMPUTER SCIENCE + AI ENGINEERING</motion.p><motion.h1 variants={fadeUp}>BUILDING USEFUL<br />THINGS, <em>CAREFULLY.</em></motion.h1><motion.p variants={fadeUp}>Computer Science student in Yangon building practical AI applications, full-stack software, cybersecurity tools, and bilingual digital products.</motion.p><motion.span variants={fadeUp}>AI ENGINEER STATUS · ACTIVE · OPEN TO OPPORTUNITIES</motion.span></motion.div><motion.div className="code-card" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: .7, ease: [0.22, 1, 0.36, 1] }}><small>portfolio.ts</small><pre>{`const maker = {\n  focus: ['web', 'ai',\n    'open source'],\n  status: 'shipping'\n}`}</pre><b>AVAILABLE FOR NEW PROJECTS</b></motion.div></div></section>
    <section className="section cream"><Reveal><SectionTitle index="01" eyebrow="ABOUT THE DEVELOPER" title="CODE WITH CONTEXT." /></Reveal><div className="about-grid"><p className="big-copy">Creative developer, AI product builder, and Junior Graphic Designer studying Computer Science, with experience across responsive web apps, desktop software, PWAs, APIs, and command-line tools.</p><StaggerGrid className="dev-stats"><motion.article variants={fadeUp}><strong><CountUp value={gh.publicRepos} /></strong><span>PUBLIC REPOSITORIES</span></motion.article><motion.article variants={fadeUp}><strong><CountUp value={gh.deployedCount} /></strong><span>LIVE DEPLOYMENTS</span></motion.article><motion.article variants={fadeUp}><strong><CountUp value={gh.languages.length || programmingLanguages.length} /></strong><span>LANGUAGES USED</span></motion.article><motion.article variants={fadeUp}><strong>∞</strong><span>CURIOSITY</span></motion.article></StaggerGrid></div><StaggerGrid className="developer-profile-grid"><motion.article variants={fadeUp} className="ai-status-card"><small>AI ENGINEER STATUS</small><h3>ACTIVE + BUILDING</h3><p>Developing practical AI applications and open to AI, software, and product engineering opportunities.</p></motion.article><motion.article variants={fadeUp}><small>SPOKEN LANGUAGES</small><h3>COMMUNICATION</h3><ul>{profile.languages.map(language => <li key={language.name}><b>{language.name}</b><span>{language.level}</span></li>)}</ul></motion.article><motion.article variants={fadeUp}><small>PROGRAMMING LANGUAGES</small><h3>CORE STACK</h3><div className="language-tags">{stackLanguages.map(language => <span key={language}>{language}</span>)}</div></motion.article></StaggerGrid></section>
    <section className="section forest"><Reveal><SectionTitle index="02" eyebrow="FEATURED PROJECTS" title="FROM REPO TO REAL WORLD." copy={`A few builds worth opening — ${gh.publicRepos} public repositories in total on github.com/${gh.login}.`} /></Reveal><StaggerGrid className="repo-grid">{gh.featured.map((r, i) => <motion.article key={r.name} variants={fadeUp} whileHover={{ y: -8 }} className={i === 2 ? 'wide' : ''}><span>{String(i + 1).padStart(2, '0')}</span><h3>{r.title}</h3><p>{r.description}</p><div>{r.language && <b>{r.language}</b>}{r.stars > 0 && <b><Star /> {r.stars}</b>}</div><div className="repo-links"><a href={r.url} target="_blank" rel="noreferrer">CODE <Github /></a>{r.homepage && <a href={r.homepage} target="_blank" rel="noreferrer">LIVE <ExternalLink /></a>}</div></motion.article>)}</StaggerGrid><a className="repo-all" href={`${gh.profileUrl}?tab=repositories`} target="_blank" rel="noreferrer">ALL {gh.publicRepos} REPOSITORIES ON GITHUB <ArrowRight /></a></section>
    <section className="section blue"><Reveal><SectionTitle index="03" eyebrow="SELECTED PROJECT · HACKATHON" title="A WEEKEND BUILD THAT SHIPPED." /></Reveal><motion.article className="hack-feature" whileHover={{ y: -5 }}><div className="hack-panel"><b>CURSOR AI HACKATHON MYANMAR</b><img className="hack-logo" src="/pyan-thone/logo.webp" alt="Pyan Thone" width={164} height={164} /><span>UI/UX + FRONTEND · AUGUST 2026</span></div><div><h3>PYAN THONE</h3><p>A trusted second-hand marketplace with condition evidence on every listing and verified seller trust scores—buy and sell used products safely with people nearby. Bilingual EN / မြန်မာ.</p><div className="hack-tags"><b>Leadership</b><b>Frontend</b><b>Figma</b></div><div className="hack-actions"><a className="primary" href="https://pyan-thone-sigma.vercel.app" target="_blank" rel="noreferrer">OPEN LIVE DEMO <ExternalLink /></a><button className="ghost" onClick={() => go('/case-study/cursor-ai-hackathon')}>READ CASE STUDY <ArrowRight /></button></div></div></motion.article></section>
    <section className="section cream"><Reveal><SectionTitle index="04" eyebrow="PRODUCT THINKING" title="HOW I TURN A PROBLEM INTO A SYSTEM." /></Reveal><div className="system-flow"><FlowFill />{['DISCOVER', 'DEFINE', 'BUILD', 'OPERATE'].map((x, i) => <article key={x}><span>0{i + 1}</span><h3>{x}</h3><p>{['Clarify users, risks, and failures.', 'Make interfaces, data, and scope explicit.', 'Ship in small, testable modules.', 'Measure, document, and improve.'][i]}</p></article>)}</div></section>
    <section className="section blue"><Reveal><SectionTitle index="05" eyebrow="EXPERIENCE + EDUCATION" title="SHIPPING SOFTWARE. LEARNING IN PUBLIC." /></Reveal><div className="experience-card"><div><small>RECENT EXPERIENCE</small><h3>Computer Science Student</h3><p>Full-stack development, software engineering, cybersecurity, and practical product work.</p><h3>KBZPay Student Ambassador</h3><p>Campus outreach, communication, and brand representation.</p></div><pre>{`NOW\n- Building agent-friendly tools\n- Security education work\n- Shipping bilingual products\n- Open to Web Developer roles`}</pre></div></section>
  </div>;
}

const stats = [['80%', 'SELECTED TIMETABLE'], ['75%', 'WOULD USE THE APP'], ['75%', 'WANTED ANNOUNCEMENTS'], ['70%', 'TRACK ATTENDANCE'], ['65%', 'CHECK DAILY'], ['65%', 'SAVE 30–60 MIN']];
const personas = [
  ['Nan Yati Oo', 'The last organizer', 'One trusted Today view', 'Classes, rooms, changes, priority deadlines'],
  ['Minn Myat', 'The deadline-focused planner', 'Clear status and context', 'Deadlines, workload, attendance, careers'],
  ['Thaddar Su', 'The announcement checker', 'Priority alerts linked to changes', 'Timely notices with context and next action'],
];

function CaseStudy() {
  return <div id="austonian-hub" className="page case-page"><section className="case-hero"><div><p>KAUNG KHANT KO / CASE STUDY 01</p><h1>AUSTONIAN HUB</h1><p>One trusted place for classes, deadlines, announcements, identity, benefits, and student services.</p><small>ABOUT THE PRODUCT</small><strong>A mobile student hub for Auston College · HND 2nd Semester · 2026</strong><a className="case-cta" href="#case-study-content">RESEARCH / IA / WIREFRAMES / TESTING / FINAL UI</a></div><motion.img src="/austonian/home.png" alt="Austonian Hub home screen" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} /></section>
    <section id="case-study-content" className="case-section cream"><Reveal><SectionTitle index="01" eyebrow="THE PROBLEM + SOLUTION" title="IMPORTANT STUDENT INFORMATION IS FRAGMENTED." /></Reveal><div className="problem-grid"><article className="dark"><small>PROBLEM STATEMENT</small><p>Students move between chats, spreadsheets, emails, and noticeboards to find classes, deadlines, announcements, identity, and opportunities.</p></article><article className="blue"><small>THE SOLUTION</small><p>A single mobile dashboard that makes priority visible, preserves context, and turns notices into clear next actions.</p></article></div><div className="evidence"><b>DESIGN PRINCIPLE</b><span>NOTICE → UNDERSTAND → ACT → CONFIRM</span><strong>65% expected to save 30–60 minutes.</strong></div></section>
    <section className="case-section blue"><Reveal><SectionTitle index="02" eyebrow="DESIGN PROCESS + RESEARCH" title="RESEARCH BEFORE PIXELS." /></Reveal><div className="process-row">{['DISCOVER', 'DEFINE', 'IDEATE', 'WIREFRAME', 'TEST', 'REFINE'].map((x, i) => <article key={x}><small>0{i + 1}</small><b>{x}</b></article>)}</div><div className="research-grid">{stats.map(([value, label]) => <article key={label}><strong>{value}</strong><span>{label}</span></article>)}</div></section>
    <section className="case-section cream"><Reveal><SectionTitle index="03" eyebrow="USER RESEARCH · PERSONAS" title="DIFFERENT HABITS. THE SAME TRUST PROBLEM." /></Reveal><div className="persona-grid">{personas.map(([name, type, need, behavior], i) => <article key={name} className={i === 1 ? 'blue' : 'dark'}><span>{name.split(' ').map(x => x[0]).join('')}</span><h3>{name}</h3><small>{type}</small><b>NEEDS</b><p>{need}</p><b>BEHAVIOR</b><p>{behavior}</p></article>)}</div><div className="shared-insight"><b>SHARED NEED</b> One trusted source that makes priority visible without adding another channel.</div></section>
    <section className="case-section forest"><Reveal><SectionTitle index="04" eyebrow="DESIGN SYSTEM" title="A CLEAR SYSTEM FOR A BUSY STUDENT DAY." /></Reveal><div className="system-showcase"><div><small>COLOR</small><div className="swatches">{colors.map(c => <span key={c} style={{ background: c }}><i>{c}</i></span>)}</div></div><div><small>TYPOGRAPHY</small><h3>INTER</h3><p>Clear hierarchy for headings, labels, body copy, status, and navigation.</p></div></div><div className="principle-row">{['16–20 px radius', 'Clear status colors', 'One primary action', 'Six-route navigation'].map(x => <span key={x}>{x}</span>)}</div></section>
    <section className="case-section cream"><Reveal><SectionTitle index="05" eyebrow="USER FLOW + INFORMATION ARCHITECTURE" title="ONE CONNECTED STUDENT DAY." /></Reveal><div className="ia-row">{screens.map(([name]) => <span key={name}>{name}</span>)}</div><div className="flow-row">{['OPEN APP', 'SCAN TODAY', 'OPEN PRIORITY', 'VIEW CONTEXT', 'TAKE ACTION'].map((x, i) => <span key={x}>{x}{i < 4 && <ArrowRight />}</span>)}</div><p className="flow-note">Every important item answers: What happened? Why does it matter? What can I do next?</p></section>
    <section className="case-section blue"><Reveal><SectionTitle index="06" eyebrow="WIREFRAMES" title="STRUCTURE BEFORE STYLE." /></Reveal><div className="wireframe-row">{wireframes.map(([name, src], i) => <motion.article key={name} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .05 }}><img src={src} alt={`${name} low-fidelity screen`} /><b>{name}</b></motion.article>)}</div><div className="decision-note"><b>DESIGN DECISION</b> Navigation stayed fixed across all six routes while content priority changed by task.</div></section>
    <section className="case-section forest"><Reveal><SectionTitle index="07" eyebrow="FINAL UI + ANNOTATIONS" title="REAL HIGH-FIDELITY SCREENS." /></Reveal><div className="final-row">{screens.map(([name, src], i) => <motion.article key={name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06 }}><img src={src} alt={`${name} final UI`} /><b>{name}</b></motion.article>)}</div><div className="annotation-grid">{screens.map(([name,, note]) => <article key={name}><b>{name}</b><p>{note}.</p></article>)}</div><div className="fidelity-note"><b>FROM STRUCTURE TO SIGNAL</b> Color and hierarchy were introduced only after the six-route model and priority flow were stable.</div></section>
    <section className="case-section gold"><Reveal><SectionTitle index="08" eyebrow="MOCKUPS" title="THE SYSTEM, WITHOUT THE GIMMICKS." copy="Real screens shown at readable scale—no device shells and no decorative distortion." /></Reveal><div className="flat-showcase">{[screens[0], screens[2], screens[4]].map(([name, src, note]) => <article key={name}><img src={src} alt={`${name} screen`} /><div><h3>{name}</h3><p>{note}</p></div></article>)}</div></section>
  </div>;
}

const hackResearch: [string, string][] = [
  ['#1', 'Condition disputes are the top complaint in second-hand buying'],
  ['Gut', 'Buyers judge sellers from screenshots and mutual friends'],
  ['COD', 'Most insist on cash on delivery because paying first feels unsafe'],
  ['2 langs', 'Listings and chat happen in both English and Burmese'],
  ['Local', 'People want to buy from someone a few km away, not a courier'],
  ['Anchor', 'Sellers want a fair price from real past sales, not guesswork'],
];
const hackSolutions: [string, string][] = [
  ['CONDITION EVIDENCE', 'Photos, a condition checklist, and diagnostics attached to every product—no more guessing from one blurry image.'],
  ['VERIFIED TRUST SCORES', 'Seller scores built from real completed sales and buyer reviews, shown on every listing and every card.'],
  ['PROTECTED CHAT & PAYMENT', 'In-app offers and chat, with payment held until the buyer confirms the item, and admin dispute review on every order.'],
  ['ONE ACCOUNT, TWO MODES', 'Buy and sell from the same profile. Sellers get a storefront, listing tools, and an orders and revenue dashboard.'],
];

function HackathonCaseStudy() {
  return <div id="pyan-thone" className="page case-page">
    <section className="case-hero">
      <div><p>KAUNG KHANT KO / CASE STUDY 02</p><h1>PYAN THONE</h1><p>A trusted second-hand marketplace where an item's condition and the seller's history are visible before you buy.</p><small>ABOUT THE PROJECT</small><strong>Cursor AI Hackathon Myanmar · UI/UX + Frontend · August 2026 · Team lead</strong><a className="case-cta" href="#hack-content">PROBLEM / RESEARCH / SLOGAN / SOLUTIONS / DEMO</a></div>
      <aside className="case-brand"><img src="/pyan-thone/logo.webp" alt="Pyan Thone logo" width={300} height={300} /><span className="tag-condition">CONDITION: GOOD ✓</span><span className="tag-trust">SELLER TRUST ★★★★★</span><span className="tag-note">ပြန်သုံး = use again</span></aside>
    </section>
    <section id="hack-content" className="case-section cream"><Reveal><SectionTitle index="01" eyebrow="THE PROBLEM" title="SECOND-HAND TRADING RUNS ON BLIND TRUST." /></Reveal>
      <div className="problem-grid"><article className="dark"><small>FOR BUYERS</small><p>Listings hide defects, seller history is invisible, and payment happens before you can inspect anything. People overpay for worse-than-described items and have nowhere to take a dispute.</p></article><article className="blue"><small>FOR SELLERS</small><p>Honest sellers have no way to prove it. They compete on price with scammers and lose deals over trust they never had a chance to build.</p></article></div>
      <div className="evidence"><b>THE GAP</b><span>NO CONDITION EVIDENCE · NO SELLER HISTORY · NO PROTECTION</span><strong>Trust is assumed, never shown.</strong></div>
    </section>
    <section className="case-section blue"><Reveal><SectionTitle index="02" eyebrow="RESEARCH" title="WE ASKED PEOPLE WHO ACTUALLY BUY AND SELL USED." /></Reveal>
      <div className="process-row">{['TALK', 'MAP PAIN', 'PRIORITISE', 'PROTOTYPE', 'BUILD', 'DEMO'].map((x, i) => <article key={x}><small>0{i + 1}</small><b>{x}</b></article>)}</div>
      <div className="research-grid">{hackResearch.map(([value, label]) => <article key={label}><strong>{value}</strong><span>{label}</span></article>)}</div>
    </section>
    <section className="case-section forest"><div className="slogan-band"><Reveal><h2>Give your belongings a <em>new life</em>.</h2></Reveal><p>Pyan Thone — ပြန်သုံး, “use again.” The name is the promise: nothing good gets thrown away while someone nearby still wants it.</p></div></section>
    <section className="case-section cream"><Reveal><SectionTitle index="03" eyebrow="THE SOLUTION" title="MAKE TRUST VISIBLE BEFORE THE SALE." /></Reveal>
      <div className="system-flow"><FlowFill />{hackSolutions.map(([title, body], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
      <div className="principle-row">{['Condition badge on every card', 'Distance + rating at a glance', 'EN / မြန်မာ toggle', 'Payment held in escrow'].map(x => <span key={x}>{x}</span>)}</div>
    </section>
    <section className="case-section blue"><Reveal><SectionTitle index="04" eyebrow="DEMO" title="TRY THE LIVE PROTOTYPE." copy="Built inside the hackathon window with Cursor—front to back, bilingual, deployed." /></Reveal>
      <div className="demo-cta"><div><h3>pyan-thone-sigma.vercel.app</h3><p>Walk the buyer marketplace, open the seller dashboard, and flip the EN / မြန်မာ toggle.</p></div><a href="https://pyan-thone-sigma.vercel.app" target="_blank" rel="noreferrer">OPEN LIVE DEMO <ExternalLink /></a></div>
      <div className="flow-row">{['HOME', 'MARKETPLACE', 'PRODUCT + CONDITION', 'OFFER + CHAT', 'SELLER DASHBOARD'].map((x, i) => <span key={x}>{x}{i < 4 && <ArrowRight />}</span>)}</div>
    </section>
    
  </div>;
}

function SuYetDesigns() {
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
      if (active === null) return;
      if (e.key === 'ArrowRight') setActive((active + 1) % suYetPieces.length);
      if (e.key === 'ArrowLeft') setActive((active - 1 + suYetPieces.length) % suYetPieces.length);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [active]);
  const piece = active === null ? null : suYetPieces[active];
  return <div id="su-yet" className="page museum-page"><section className="route-hero museum-hero"><div className="route-hero-inner"><div className="hero-copy"><p>KAUNG KHANT KO · COLLECTION 01</p><h1>SU YET<br />DESIGNS.</h1><p>A curated hall of editorial poster work—technology ideas translated into bold, bilingual visual essays for the SUYET publication.</p><span>ON VIEW · {suYetPieces.length} WORK{suYetPieces.length === 1 ? '' : 'S'} · YANGON</span></div><motion.div className="selected-card" initial={{ rotate: 3, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}><small>THE COLLECTION</small><div>SU<br />YET<br />DESIGNS</div><b>{suYetPieces[0]?.year ?? '2026'}</b><p>POSTER · EDITORIAL · COLLAGE</p></motion.div><small className="scroll-label">ENTER THE GALLERY</small></div></section>
    <section className="section cream"><Reveal><SectionTitle index="00" eyebrow="CURATORIAL NOTE" title="ONE IDEA PER POSTER." copy="Each piece pairs a single technology idea with a constructed image—classical sculpture, salvaged hardware, working hands—rendered in a restrained grey palette cut by a single insistent red. English headline, Burmese body: the series is written for readers who move between both." /></Reveal></section>
    <section className="section forest museum-hall"><Reveal><SectionTitle index="01" eyebrow="MAIN GALLERY" title="ON THE WALL." /></Reveal>
      <div className="gallery-wall">{suYetPieces.map((p, i) => <motion.figure key={p.no} className="artwork" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-6%' }} transition={{ delay: i * .08, duration: .6 }}>
        <button className="frame" onClick={() => setActive(i)} aria-label={`View ${p.title} enlarged`}><img src={p.src} alt={`${p.title}${p.series ? ` — SUYET ${p.series}` : ''} poster`} width={1280} height={1280} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" /></button>
        <figcaption className="wall-label"><span className="wl-no">{p.no}</span><h3>{p.title}</h3><p className="wl-meta">Kaung Khant Ko · {p.year}</p>{p.series && <p className="wl-series">SUYET · {p.series}</p>}<p className="wl-medium">{p.medium}</p>{p.note && <p className="wl-note">{p.note}</p>}</figcaption>
      </motion.figure>)}
      {suYetPieces.length === 0 && <p className="gallery-empty">This collection is being hung. Add a frame named <code>SUYET — Title</code> to the linked Figma file and it will appear here on the next sync.</p>}</div>
    </section>
    <section className="section sage"><Reveal><SectionTitle index="02" eyebrow="ABOUT THE SERIES" title="SUYET / TECH EXPLAINED." copy="SUYET is an independent knowledge publication. Each drop takes one idea—open source, privacy, collaboration—and is designed to be legible at thumbnail scale in a feed and rewarding at full size on a wall. New posters are drawn straight from the studio Figma file." /></Reveal>
      <div className="principle-row">{['Grey + one red', 'English head · Burmese body', 'Constructed imagery', 'Feed-first legibility'].map(x => <span key={x}>{x}</span>)}</div>
    </section>
    
    <AnimatePresence>{piece && <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActive(null)}>
      <button className="lb-close" onClick={() => setActive(null)} aria-label="Close"><X /></button>
      <button className="lb-nav lb-prev" onClick={e => { e.stopPropagation(); setActive((active! - 1 + suYetPieces.length) % suYetPieces.length); }} aria-label="Previous work"><ArrowLeft /></button>
      <motion.figure className="lb-inner" key={piece.no} initial={{ scale: .96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={e => e.stopPropagation()}>
        <img src={piece.src} alt={`${piece.title} — SUYET ${piece.series} poster`} />
        <figcaption><span>{piece.no}{piece.series ? ` · SUYET / ${piece.series}` : ' · SUYET'}</span><h3>{piece.title}</h3><p>{piece.medium} · {piece.year}</p>{piece.note && <p className="lb-note">{piece.note}</p>}</figcaption>
      </motion.figure>
      <button className="lb-nav lb-next" onClick={e => { e.stopPropagation(); setActive((active! + 1) % suYetPieces.length); }} aria-label="Next work"><ArrowRight /></button>
    </motion.div>}</AnimatePresence>
  </div>;
}

function SkillsSection() {
  return <section id="skills" className="section skills-section">
    <Reveal><SectionTitle index="★" eyebrow="MY TOOLKIT" title="THE TOOLS I PLAY WITH." copy="Drag the orbit, poke a tile. Design apps for making things look right, AI tools for making them ship faster." /></Reveal>
    <div className="skills-layout">
      <div className="skills-3d"><Suspense fallback={<div className="lanyard-fallback" />}><SceneGuard><SkillsOrbit /></SceneGuard></Suspense></div>
      <StaggerGrid className="skill-grid">{tools.map((t, i) => <motion.article key={t.name} variants={fadeUp} className="skill-card" style={{ '--tool': t.color, rotate: [-4, 3, -3, 5, -5, 3, -4][i] } as unknown as React.CSSProperties} whileHover={{ y: -8, rotate: 0, scale: 1.04 }} whileTap={{ scale: .97 }}>
        <motion.span className="skill-mark" animate={{ y: [0, -6, 0], rotate: [0, i % 2 ? 6 : -6, 0] }} transition={{ duration: 3 + i * .4, repeat: Infinity, ease: 'easeInOut' }}><img src={t.logo} alt="" width={30} height={30} /></motion.span>
        <h3>{t.name}</h3><small>{t.group}</small><p>{t.note}</p>
      </motion.article>)}</StaggerGrid>
    </div>
    <div className="skill-marquee" aria-hidden="true"><div>{[...tools, ...tools, ...tools].map((t, i) => <span key={i}>{t.name} ✦</span>)}</div></div>
  </section>;
}

function AllProjects() {
  const gh = useGitHub();
  const code = gh.repos.filter(r => r.name.toLowerCase() !== gh.login.toLowerCase());
  const design = [
    { title: 'Austonian Hub', tag: 'UI/UX case study', text: 'Mobile student hub for Auston College: research, IA, wireframes and final UI.', go: '/case-study/austonian-hub' as RoutePath },
    { title: 'Su Yet Designs', tag: 'Poster series', text: 'Bilingual editorial posters for the SUYET tech publication.', go: '/design/su-yet-designs' as RoutePath },
    { title: 'Donato Design', tag: 'Programme · participant', text: 'Graphic design programme: Master Class, Photoshop and Illustrator courses.', go: '/design' as RoutePath },
    { title: 'Pyan Thone', tag: 'Hackathon · UI/UX + frontend', text: 'Trusted second-hand marketplace built at Cursor AI Hackathon Myanmar.', go: '/case-study/cursor-ai-hackathon' as RoutePath },
  ];
  return <section id="all-projects" className="section cream all-projects">
    <Reveal><SectionTitle index="∞" eyebrow="ALL PROJECTS" title="EVERYTHING I'VE MADE SO FAR." copy={`${design.length} design projects and ${code.length} code projects, straight from github.com/${gh.login}.`} /></Reveal>
    <h3 className="project-group">DESIGN</h3>
    <StaggerGrid className="project-list">{design.map(d => <motion.button key={d.title} variants={fadeUp} className="project-chip" whileHover={{ y: -6, rotate: -1 }} onClick={() => go(d.go)}><small>{d.tag}</small><h4>{d.title}</h4><p>{d.text}</p><b>OPEN <ArrowRight /></b></motion.button>)}</StaggerGrid>
    <h3 className="project-group">CODE</h3>
    <StaggerGrid className="project-list">{code.map(r => <motion.article key={r.name} variants={fadeUp} className="project-chip" whileHover={{ y: -6, rotate: 1 }}><small>{r.language || 'Project'}</small><h4>{r.name.replace(/[-_]/g, ' ')}</h4><p>{r.description ? (r.description.length > 110 ? r.description.slice(0, 107) + '…' : r.description) : 'Personal build on GitHub.'}</p><div className="repo-links"><a href={r.url} target="_blank" rel="noreferrer">CODE <Github /></a>{r.homepage && <a href={r.homepage} target="_blank" rel="noreferrer">LIVE <ExternalLink /></a>}</div></motion.article>)}</StaggerGrid>
  </section>;
}

function ScrollRing() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: .001 });
  const [atTop, setAtTop] = useState(true);
  const circumference = 2 * Math.PI * 21;
  useEffect(() => scrollYProgress.on('change', v => setAtTop(v < 0.03)), [scrollYProgress]);
  const onClick = () => {
    if (atTop) {
      window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  return <motion.button
    className="scroll-ring"
    aria-label={atTop ? 'Scroll down' : 'Back to top'}
    onClick={onClick}
    initial={{ opacity: 0, scale: .6 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: .3, ease: [0.22, 1, 0.36, 1] }}
  >
    <span className="ring-bg" />
    <svg viewBox="0 0 48 48"><circle className="track" cx="24" cy="24" r="21" /><motion.circle className="fill" cx="24" cy="24" r="21" style={{ pathLength: progress }} strokeDasharray={circumference} /></svg>
    <motion.span className="ring-icon" key={atTop ? 'down' : 'up'} initial={{ opacity: 0, y: atTop ? -6 : 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}>
      {atTop ? <ArrowDown /> : <ArrowUp />}
    </motion.span>
  </motion.button>;
}

type CursorState = 'hidden' | 'idle' | 'hover' | 'down';

function Cursor() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<CursorState>('hidden');
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 380, damping: 30, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 380, damping: 30, mass: 0.5 });

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    const interactive = 'a,button,[role="button"],input,textarea,select,label,summary';
    const isInteractive = (t: EventTarget | null) => !!(t instanceof Element && t.closest(interactive));
    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setState(s => (s === 'hidden' ? (isInteractive(e.target) ? 'hover' : 'idle') : s));
    };
    const over = (e: MouseEvent) => setState(isInteractive(e.target) ? 'hover' : 'idle');
    const down = () => setState(s => (s === 'hidden' ? s : 'down'));
    const up = (e: MouseEvent) => setState(isInteractive(e.target) ? 'hover' : 'idle');
    const leave = () => setState('hidden');
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    document.addEventListener('mouseleave', leave);
    return () => {
      root.classList.remove('has-cursor');
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
      document.removeEventListener('mouseleave', leave);
    };
  }, [x, y]);

  return <div className="cursor-layer" data-state={state} aria-hidden="true">
    <motion.div className="cursor-dot" style={{ x, y }} />
    <motion.div className="cursor-ring" style={{ x: reduce ? x : rx, y: reduce ? y : ry }} />
  </div>;
}

function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: .001 });
  useEffect(() => {
    const hash = location.hash.slice(1);
    const legacy = (Object.entries(sectionFor) as [RoutePath, string][]).find(([path]) => path !== '/' && location.pathname.replace(/\/+$/, '') === path)?.[1];
    const id = hash || legacy;
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 120);
  }, []);
  return <MotionConfig reducedMotion="user"><a className="skip-link" href="#main">Skip to content</a><Cursor /><motion.div className="scroll-progress" style={{ scaleX }} /><ScrollRing /><SiteHeader />
    <main id="main"><Landing /><SkillsSection /><DesignRoute /><SuYetDesigns /><DeveloperRoute /><CaseStudy /><HackathonCaseStudy /><AllProjects /><CredentialsLanyard /></main>
    <Footer label="KAUNG KHANT KO / PORTFOLIO 2026" /></MotionConfig>;
}

export default App;
