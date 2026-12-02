import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { getSiteSession, loginToSite } from "@/lib/siteAuth";

export default function Login() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSiteSession().then(session => {
      if (session.authenticated) setLocation("/admin");
    }).catch(() => undefined);
  }, [setLocation]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!password.trim()) {
      setError("اكتب كلمة المرور أولاً.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await loginToSite(password);
      setLocation("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تسجيل الدخول.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-backdrop" />
      <Link href="/" className="auth-brand"><span className="brand-mark">A1</span><span>A1 Store</span></Link>
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-card-top"><div className="lock-badge"><LockKeyhole size={20} /></div><span className="eyebrow">مساحة محمية</span></div>
        <h1 id="login-title">مرحباً بعودتك.</h1>
        <p className="login-intro">أدخل كلمة المرور للوصول إلى لوحة إدارة أعمال آدم القيسي.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="site-password">كلمة المرور</label>
          <div className="password-field">
            <input id="site-password" type={showPassword ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} placeholder="••••••••" autoComplete="current-password" autoFocus />
            <button type="button" className="icon-button" aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary button-full" type="submit" disabled={busy}>{busy ? <><span className="button-spinner" /> جارٍ التحقق...</> : <>دخول آمن <ArrowRight size={18} /></>}</button>
        </form>
        <div className="login-note"><span className="secure-dot" /> الجلسة محمية ولا تُظهر كلمة المرور في الرابط.</div>
      </section>
      <p className="auth-footer">A1 Store / Admin access</p>
    </main>
  );
}
