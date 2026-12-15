import { useCallback, useEffect, useRef, useState } from 'react';

type Page = 1 | 2 | 3;
const choices = ['МакШмак 🍔', 'Додо Пицца 🍕', 'Гулять под вечер 🌙', 'Кино 🎬', 'Сюрприз от тебя 🎁'];

function FogCanvas({ onReveal }: { onReveal: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const erasedRef = useRef(false);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      grad.addColorStop(0, 'rgba(225,225,230,.94)');
      grad.addColorStop(.45, 'rgba(165,165,175,.88)');
      grad.addColorStop(1, 'rgba(235,235,240,.92)');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rect.width, rect.height);
      // Foggy glass grain and droplets
      for (let i = 0; i < 95; i++) {
        const x = Math.random() * rect.width, y = Math.random() * rect.height;
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * .15})`;
        ctx.beginPath(); ctx.arc(x, y, Math.random() * 2.2, 0, Math.PI * 2); ctx.fill();
      }
      setReady(true);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault(); drawingRef.current = true; e.currentTarget.setPointerCapture(e.pointerId);
    lastRef.current = point(e); erase(e);
  };
  const erase = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const p = point(e), last = lastRef.current || p;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 58;
    ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y, 29, 0, Math.PI * 2); ctx.fill();
    lastRef.current = p;
    if (!erasedRef.current) { erasedRef.current = true; onReveal(); }
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    // Sample alpha every ~100 pixels for an inexpensive reveal threshold estimate.
    for (let i = 3; i < pixels.length; i += 400) if (pixels[i] < 30) clear++;
    if (clear / (pixels.length / 400) > .42) canvas.style.opacity = '0';
  };
  return <canvas ref={canvasRef} className={`fog ${ready ? 'fog-ready' : ''}`} onPointerDown={start} onPointerMove={erase} onPointerUp={() => { drawingRef.current = false; lastRef.current = null; }} onPointerCancel={() => { drawingRef.current = false; }} aria-label="Сотри запотевшее стекло пальцем" />;
}

function HeartBurst({ count = 34 }: { count?: number }) {
  return <div className="burst" aria-hidden="true">{Array.from({ length: count }, (_, i) => <span key={i} style={{
    left: `${8 + Math.random() * 84}%`, animationDelay: `${Math.random() * .8}s`,
    '--drift': `${(Math.random() - .5) * 240}px`, '--size': `${14 + Math.random() * 24}px`,
  } as React.CSSProperties}>❤️</span>)}</div>;
}

export default function App() {
  const [page, setPage] = useState<Page>(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [burst, setBurst] = useState(false);
  const [finalText, setFinalText] = useState(false);
  const [showNo, setShowNo] = useState(true);

  const moveNo = useCallback(() => {
    setNoPos({ x: (Math.random() - .5) * 220, y: (Math.random() - .5) * 250 });
  }, []);
  const toggle = (choice: string) => setSelected(prev => prev.includes(choice) ? prev.filter(x => x !== choice) : [...prev, choice]);
  const celebrate = () => {
    setBurst(true);
    window.setTimeout(() => setFinalText(true), 1700);
  };

  return <main className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topline"><span className="brand-mark">♥</span><span>Только для тебя</span><span className="step">{page} / 3</span></header>
    {page === 1 && <section className="page page-one">
      <div className="sticker" aria-hidden="true">🐈‍⬛<span>❤️</span></div>
      <div className="invite-card">
        <div className="under-glass"><div className="eyebrow">У меня есть вопрос…</div><h1>Сонь ты пойдёшь со мной<br/>на свидангадэм?</h1><p>Проведи пальцем по стеклу 💭</p>
          <div className="answers"><button className="yes-button" onClick={() => setPage(2)}>Да <span>♥</span></button>
            {showNo && <button className="no-button" style={{ transform: `translate(${noPos.x}px, ${noPos.y}px)` }} onPointerEnter={moveNo} onTouchStart={(e) => { e.preventDefault(); moveNo(); }} onClick={moveNo}>Нет 🙈</button>}</div>
        </div>
        <FogCanvas onReveal={() => setRevealed(true)}/>
      </div>
      <div className={`hint ${revealed ? 'hint-hidden' : ''}`}>✦ Сотри туман, чтобы увидеть вопрос ✦</div>
      {revealed && <div className="reveal-note">Ты всё видишь… теперь выбирай ❤️</div>}
    </section>}
    {page === 2 && <section className="page page-two">
      <div className="mini-heart">♥</div><div className="eyebrow">Маленький план на двоих</div>
      <h1>Я рад, что ты<br/><em>согласилась</em> ❤️</h1>
      <p className="subtitle">Что ты хочешь делать?<br/><span>Можешь выбрать несколько вариантов</span></p>
      <div className="choices">{choices.map((choice, i) => <button key={choice} className={`glass-choice ${selected.includes(choice) ? 'selected' : ''}`} onClick={() => toggle(choice)}>
        <span className="choice-icon">{['🍔','🍕','🌙','🎬','🎁'][i]}</span><span>{choice.replace(/^\S+\s/, '')}</span><span className="check">{selected.includes(choice) ? '✓' : '+'}</span>
      </button>)}</div>
      <button className={`continue ${selected.length ? 'active' : ''}`} disabled={!selected.length} onClick={() => setPage(3)}>Продолжить <span>→</span></button>
    </section>}
    {page === 3 && <section className="page page-three">
      <div className="date-badge"><span>НАША ВСТРЕЧА</span><strong>18.12.2026</strong><small>Пятница · сохрани дату ❤️</small></div>
      <div className="big-heart">♥</div>
      <h1>Супер! Давай<br/>сделаем это<br/><em>18.12.2026</em></h1>
      <p className="subtitle">Будет наш маленький особенный вечер.</p>
      <button className="continue active press-me" onClick={celebrate}>Нажми на меня <span>♥</span></button>
      {burst && <HeartBurst/>}
      {finalText && <div className="final-overlay"><div className="final-glow"/><div className="final-heart">❤️</div><h2>Абчихжба ебаный рот</h2><p>ну всё, теперь точно свидание 😭</p></div>}
    </section>}
    <footer className="footer"><span>Сделано с ♥</span><span className="footer-dots"><i/><i/><i/></span></footer>
  </main>;
}
