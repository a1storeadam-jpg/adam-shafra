import { ArrowRight, Check, CircleDot, Clock3, Mail, Send } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "wouter";
import { InteractiveParticles } from "./Home";

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <main className="contact-page developer-site">
      <InteractiveParticles />
      <div className="motion-field" aria-hidden="true"><span className="motion-orb orb-a" /><span className="motion-orb orb-b" /><span className="motion-dot dot-a" /><span className="motion-dot dot-c" /><span className="motion-dot dot-e" /></div>
      <div className="code-background" aria-hidden="true"><span>npm run connect</span><span>const idea = message;</span><span>await buildTogether();</span><span>status: open_to_work</span></div>
      <header className="site-header page-width contact-header">
        <Link href="/" aria-label="العودة للرئيسية"><span className="brand-mark">A1</span></Link>
        <Link href="/" className="contact-back"><ArrowRight size={16} /> العودة للموقع</Link>
      </header>
      <section className="contact-hero page-width"><div className="contact-heading"><div className="eyebrow"><span className="eyebrow-dot" /> Contact Me / 03</div><h1>لديك فكرة؟<br /><em>خلّنا نبنيها.</em></h1><p>أرسل لي تفاصيل فكرتك، وسأعود إليك لنحوّلها إلى تجربة رقمية واضحة ومفيدة.</p><div className="contact-meta"><span><Mail size={15} /> hello@a1store.dev</span><span><Clock3 size={15} /> الرد خلال 24 ساعة</span></div></div><div className="contact-symbol"><CircleDot size={22} /><span>01<br />IDEA<br />→ BUILD</span></div></section>

      <section className="contact-content page-width"><form className="contact-form" onSubmit={handleSubmit}><div className="form-title"><span className="panel-index">01</span><h2>أرسل رسالة</h2></div><label>اسمك<input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="اكتب اسمك" /></label><label>بريدك الإلكتروني<input required type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" dir="ltr" /></label><label>كيف أستطيع مساعدتك؟<textarea required rows={6} value={form.message} onChange={event => setForm({ ...form, message: event.target.value })} placeholder="أخبرني عن مشروعك أو فكرتك..." /></label>{sent && <div className="contact-success"><Check size={17} /> وصلت الرسالة إلى المساحة التجريبية بنجاح. يمكنك الآن التواصل عبر البريد مباشرة.</div>}<button type="submit" className="button button-primary button-full">إرسال الرسالة <Send size={17} /></button></form><aside className="contact-aside"><div className="contact-aside-card"><div className="contact-aside-number">02</div><h3>ماذا يمكننا<br /><span>أن نبني؟</span></h3><ul><li>مواقع وبورتفوليو شخصية</li><li>واجهات وتجارب SaaS</li><li>تطبيقات وأدوات ويب</li><li>تحسين تجربة المستخدم</li></ul></div><div className="contact-aside-note"><span className="status-live"><i /> متاح لمشاريع جديدة</span><p>فكرة صغيرة أو مشروع كبير، البداية دائماً رسالة.</p></div></aside></section>
      <footer className="site-footer page-width"><span>© A1 Store / Adam Alqaisi</span><Link href="/">العودة للرئيسية</Link></footer>
    </main>
  );
}
