import { ArrowLeft, ArrowUpLeft, Braces, Code2, Github, LockKeyhole, Terminal } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

const particlePositions = [
  [8, 19], [16, 43], [24, 76], [33, 28], [42, 64], [51, 18],
  [59, 48], [68, 79], [77, 24], [86, 56], [94, 35], [13, 88],
  [31, 91], [73, 91], [89, 83], [46, 83], [5, 62], [97, 72],
];

export function InteractiveParticles() {
  const [activeParticle, setActiveParticle] = useState<number | null>(null);

  const activateParticle = (index: number) => {
    setActiveParticle(index);
    window.setTimeout(() => setActiveParticle(current => current === index ? null : current), 700);
  };

  return (
    <div className="particle-layer" aria-label="نقاط خلفية تفاعلية">
      {particlePositions.map(([left, top], index) => (
        <button
          key={`${left}-${top}`}
          type="button"
          aria-label={`تفاعل مع النقطة ${index + 1}`}
          className={`interactive-particle ${activeParticle === index ? "is-active" : ""}`}
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${index * -0.42}s` }}
          onClick={() => activateParticle(index)}
        ><span /></button>
      ))}
      <span className="particle-hint">اضغط على النقاط</span>
    </div>
  );
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "brand compact" : "brand"} aria-label="A1 Store">
      <span className="brand-mark">A1</span>
      <span className="brand-name">A1 Store</span>
    </div>
  );
}

function WorkCard({ work, index }: { work: { id: number; title: string; imageData: string; description: string }; index: number }) {
  return (
    <article className="work-card" style={{ animationDelay: `${index * 90}ms` }}>
      <div className="work-image-wrap">
        <img src={work.imageData} alt={work.title} className="work-image" />
        <span className="work-number">0{index + 1}</span>
      </div>
      <div className="work-card-body">
        <div className="work-card-kicker">مشروع برمجي / 0{index + 1}</div>
        <h3>{work.title}</h3>
        <p>{work.description}</p>
      </div>
    </article>
  );
}

function CodeWindow() {
  return (
    <div className="code-window" dir="ltr" aria-label="مقتطف برمجي تعريفي">
      <div className="code-window-bar"><span className="window-dots"><i /><i /><i /></span><span className="window-path">adam@a1-store:~/portfolio</span><Terminal size={14} /></div>
      <div className="code-body">
        <div className="code-line"><span className="line-number">01</span><span className="code-purple">const</span> <span className="code-blue">developer</span> <span className="code-white">=</span> <span className="code-yellow">&#123;</span></div>
        <div className="code-line"><span className="line-number">02</span>&nbsp;&nbsp;<span className="code-blue">name</span><span className="code-white">:</span> <span className="code-green">&quot;Adam Alqaisi&quot;</span><span className="code-white">,</span></div>
        <div className="code-line"><span className="line-number">03</span>&nbsp;&nbsp;<span className="code-blue">role</span><span className="code-white">:</span> <span className="code-green">&quot;Software Developer&quot;</span><span className="code-white">,</span></div>
        <div className="code-line"><span className="line-number">04</span>&nbsp;&nbsp;<span className="code-blue">focus</span><span className="code-white">:</span> <span className="code-yellow">[</span></div>
        <div className="code-line"><span className="line-number">05</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="code-green">&quot;clean interfaces&quot;</span><span className="code-white">,</span></div>
        <div className="code-line"><span className="line-number">06</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="code-green">&quot;useful products&quot;</span></div>
        <div className="code-line"><span className="line-number">07</span>&nbsp;&nbsp;<span className="code-yellow">]</span><span className="code-white">,</span></div>
        <div className="code-line"><span className="line-number">08</span>&nbsp;&nbsp;<span className="code-blue">available</span><span className="code-white">:</span> <span className="code-orange">true</span></div>
        <div className="code-line"><span className="line-number">09</span><span className="code-yellow">&#125;</span><span className="code-white">;</span><span className="code-cursor">▌</span></div>
      </div>
      <div className="code-window-footer"><span><i className="status-pulse" /> main · ready</span><span>UTF-8 · TypeScript</span></div>
    </div>
  );
}

export default function Home() {
  const worksQuery = trpc.works.list.useQuery();
  const works = worksQuery.data ?? [];

  return (
    <main className="site-shell developer-site">
      <InteractiveParticles />
      <div className="motion-field" aria-hidden="true">
        <span className="motion-orb orb-a" /><span className="motion-orb orb-b" /><span className="motion-orb orb-c" />
        <span className="motion-dot dot-a" /><span className="motion-dot dot-b" /><span className="motion-dot dot-c" /><span className="motion-dot dot-d" /><span className="motion-dot dot-e" /><span className="motion-dot dot-f" />
      </div>
      <div className="code-background" aria-hidden="true"><span>npm run build</span><span>const future = await ship();</span><span>git commit -m &quot;create&quot;</span><span>if (ideas) &#123; build(); &#125;</span><span>return cleanCode;</span><span>010101 / 101010</span></div>
      <header className="site-header page-width">
        <Link href="/" aria-label="العودة للرئيسية"><BrandMark /></Link>
        <nav className="header-nav" aria-label="التنقل الرئيسي">
          <a href="#about">عني</a>
          <a href="#works">المشاريع</a>
          <Link href="/contact" className="header-contact-link">تواصل معي</Link>
          <Link href="/login" className="header-login"><LockKeyhole size={16} /> لوحة الإدارة</Link>
        </nav>
      </header>
      <section className="hero developer-hero page-width">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> مطور برمجيات · آدم القيسي</div>
          <h1>أبني تجارب<br /><em>رقمية مفيدة.</em></h1>
          <p className="hero-lede">أصمم وأطوّر واجهات ومنتجات رقمية تجمع بين الكود النظيف، التفاصيل الواضحة، وتجربة استخدام تشعر بأنها طبيعية.</p>
          <div className="hero-actions">
            <a href="#works" className="button button-primary">شاهد مشاريعي <ArrowLeft size={18} /></a>
            <a href="#about" className="text-link">تعرّف عليّ <ArrowUpLeft size={17} /></a>
          </div>
        </div>
        <div className="developer-visual"><CodeWindow /><div className="floating-code-tag tag-one"><Braces size={15} /> React / TypeScript</div><div className="floating-code-tag tag-two"><Code2 size={15} /> clean code</div></div>
      </section>

      <section className="developer-stats page-width" aria-label="معلومات المطور"><div><strong>01</strong><span>مطور<br />برمجيات</span></div><div><strong>∞</strong><span>فضول<br />مستمر</span></div><div><strong>24/7</strong><span>أفكار<br />قيد البناء</span></div><div className="stats-terminal"><Terminal size={16} /><span>status: <b>available</b></span></div></section>

      <section id="about" className="about-section page-width"><div className="section-heading"><div><div className="eyebrow">01 / عن المطور</div><h2>الكود وسيلة.<br /><span>الأثر هو الهدف.</span></h2></div><p>أؤمن أن البرمجة ليست كتابة أسطر فقط؛ هي طريقة لتحويل فكرة مبهمة إلى منتج واضح، سريع، وقابل للاستخدام.</p></div><div className="about-grid"><div className="about-card about-card-main"><div className="about-card-icon"><Code2 size={20} /></div><h3>أحل المشاكل<br />ببساطة.</h3><p>من أول فكرة إلى آخر تفصيلة في الواجهة، أركّز على بناء حلول عملية تفهم المستخدم قبل أن تبهره.</p></div><div className="about-card"><span className="card-label">أعمل مع</span><div className="skill-list"><span>React</span><span>TypeScript</span><span>Node.js</span><span>UI / UX</span><span>REST APIs</span><span>SQL</span></div></div></div></section>

      <section id="works" className="works-section page-width"><div className="section-heading"><div><div className="eyebrow">02 / المشاريع</div><h2>أعمال<br /><span>قيد العرض.</span></h2></div><p>مجموعة من المشاريع البرمجية التي تعكس طريقة عملي: واجهات دقيقة، منطق واضح، وتجارب تبقى في الذاكرة.</p></div>{worksQuery.isLoading ? <div className="empty-state"><span className="loader" /> جاري تحميل المشاريع</div> : works.length > 0 ? <div className="works-grid">{works.map((work, index) => <WorkCard key={work.id} work={work} index={index} />)}</div> : <div className="empty-state empty-state-large"><div className="empty-mark">&lt;/&gt;</div><h3>المشروع الأول يبدأ من فكرة.</h3><p>يمكن لآدم تسجيل الدخول وإضافة المشاريع البرمجية من لوحة الإدارة.</p><Link href="/login" className="button button-secondary">إضافة مشروع <ArrowLeft size={17} /></Link></div>}</section>

      <section className="contact-strip page-width"><div><div className="eyebrow">03 / لنبنِ شيئاً</div><h2>هل لديك فكرة<br /><em>نحوّلها إلى واقع؟</em></h2></div><Link href="/contact" className="button button-primary">تواصل معي <ArrowLeft size={18} /></Link></section>
      <footer className="site-footer page-width"><BrandMark compact /><p>صُنع بالكود والشغف بواسطة آدم القيسي.</p><span>© A1 Store / 2026</span></footer>
    </main>
  );
}
