import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const PAGE_COUNT = 13;
const pageTitles = ['Cover', 'Foundation', 'Logo', 'Logo configurations', 'Clear space', 'Color palette', 'Functional colors', 'Typography', 'Visual language', 'Product experience', 'Social media', 'Voice', 'Governance'];

const books = [
  { slug: 'meet-point', name: 'The Meet Point', tag: 'Brand book · 2026', pdf: '/brand/the-meet-point-brand-book.pdf', text: 'Identity, voice and product rules for a platform that helps people in Myanmar find tech events. A pin, a sparkle and one green dot do the talking.', swatches: ['#FF3038', '#22C55E', '#18181B', '#FAFAFA'] },
  { slug: 'kiiidev', name: 'KiiiDev', tag: 'Brand guidelines · 2026', pdf: '/brand/kiiidev-brand-guidelines.pdf', text: 'A calm mint and forest system for a local digital shop, from the KD monogram to checkout, social posts and support replies.', swatches: ['#CAE9BE', '#123E31', '#172621', '#F6F8F3'] },
] as const;
type Book = (typeof books)[number];

const pageSrc = (book: Book, page: number) => `/brand/${book.slug}/${String(page + 1).padStart(2, '0')}.webp`;

export default function BrandGuidelines({ heading }: { heading: ReactNode }) {
  const [book, setBook] = useState<Book | null>(null);
  const [page, setPage] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const move = (by: number) => setPage(p => (p + by + PAGE_COUNT) % PAGE_COUNT);
  const open = (b: Book) => { setBook(b); setPage(0); dialog.current?.showModal(); };

  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKey);
    const next = new Image();
    next.src = pageSrc(book, (page + 1) % PAGE_COUNT);
    return () => window.removeEventListener('keydown', onKey);
  }, [book, page]);

  return <section id="brand-guidelines" className="section cream brand-section">
    {heading}
    <div className="brand-grid">{books.map((b, i) => <motion.article key={b.slug} className="brand-book" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8%' }} transition={{ delay: i * .08 }}>
      <button type="button" className="brand-cover" onClick={() => open(b)} aria-label={`Open the ${b.name} brand book`}>
        {[5, 2, 0].map((n, k) => <img key={n} src={pageSrc(b, n)} alt="" width={1400} height={875} loading="lazy" decoding="async" style={{ '--k': k } as CSSProperties} />)}
      </button>
      <small>{b.tag} · {PAGE_COUNT} pages</small><h3>{b.name}</h3><p>{b.text}</p>
      <ul aria-label={`${b.name} main colors`}>{b.swatches.map(c => <li key={c} style={{ background: c }}><span className="sr-only">{c}</span></li>)}</ul>
      <div className="brand-actions"><button type="button" className="pill" onClick={() => open(b)}>FLIP THROUGH IT <ArrowRight aria-hidden="true" /></button><a href={b.pdf} target="_blank" rel="noreferrer">Open PDF <ExternalLink aria-hidden="true" /></a></div>
    </motion.article>)}</div>

    <dialog ref={dialog} className="brand-dialog" aria-label={book ? `${book.name} brand book` : 'Brand book'} onClose={() => setBook(null)} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      {book && <div className="brand-viewer">
        <header><b>{book.name}</b><span aria-live="polite">{pageTitles[page]} · {page + 1}/{PAGE_COUNT}</span><button type="button" onClick={() => dialog.current?.close()} aria-label="Close brand book"><X /></button></header>
        <img src={pageSrc(book, page)} alt={`${book.name} brand book, page ${page + 1}: ${pageTitles[page]}`} width={1400} height={875} />
        <footer><button type="button" onClick={() => move(-1)} aria-label="Previous page"><ArrowLeft /></button><ol>{pageTitles.map((t, n) => <li key={t}><button type="button" aria-label={`Page ${n + 1}: ${t}`} aria-current={n === page ? 'page' : undefined} onClick={() => setPage(n)} /></li>)}</ol><button type="button" onClick={() => move(1)} aria-label="Next page"><ArrowRight /></button></footer>
      </div>}
    </dialog>
  </section>;
}
