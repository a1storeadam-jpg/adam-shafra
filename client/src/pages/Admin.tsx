import { ArrowRight, Check, ImagePlus, LogOut, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { logoutFromSite } from "@/lib/siteAuth";
import { trpc } from "@/lib/trpc";

const emptyForm = { title: "", description: "", imageData: "" };

type FormState = typeof emptyForm;

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("اختر ملف صورة فقط."));
    if (file.size > 4 * 1024 * 1024) return reject(new Error("حجم الصورة يجب ألا يتجاوز 4MB."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة."));
    reader.readAsDataURL(file);
  });
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const session = trpc.site.session.useQuery();
  const worksQuery = trpc.works.list.useQuery(undefined, { enabled: Boolean(session.data?.authenticated) });
  const utils = trpc.useUtils();
  const createWork = trpc.works.create.useMutation();
  const updateWork = trpc.works.update.useMutation();
  const removeWork = trpc.works.remove.useMutation();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!session.isLoading && !session.data?.authenticated) setLocation("/login");
  }, [session.data?.authenticated, session.isLoading, setLocation]);

  if (session.isLoading || !session.data?.authenticated) {
    return <main className="admin-loading"><span className="loader" /><p>جارٍ التحقق من الجلسة...</p></main>;
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  }

  function editWork(work: { id: number; title: string; description: string; imageData: string }) {
    setEditingId(work.id);
    setForm({ title: work.title, description: work.description, imageData: work.imageData });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imageData = await readImage(file);
      setForm(current => ({ ...current, imageData }));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر رفع الصورة.");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setNotice("");
    setError("");
    if (!form.imageData) {
      setError("أضف صورة للعمل قبل الحفظ.");
      return;
    }
    try {
      if (editingId) {
        await updateWork.mutateAsync({ id: editingId, ...form });
        setNotice("تم تحديث العمل بنجاح.");
      } else {
        await createWork.mutateAsync(form);
        setNotice("تمت إضافة العمل إلى المعرض.");
      }
      await utils.works.list.invalidate();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ العمل.");
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("هل تريد حذف هذا العمل من المعرض؟")) return;
    try {
      await removeWork.mutateAsync({ id });
      await utils.works.list.invalidate();
      setNotice("تم حذف العمل.");
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حذف العمل.");
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    await logoutFromSite().catch(() => undefined);
    setLocation("/");
  }

  const saving = createWork.isPending || updateWork.isPending;
  const works = worksQuery.data ?? [];

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-logo"><span className="brand-mark">A1</span><span>A1 Store</span></Link>
        <div className="admin-sidebar-label">مساحة الإدارة</div>
        <nav className="admin-nav"><span className="admin-nav-active"><span className="nav-line" /> الأعمال</span><Link href="/"><ArrowRight size={16} /> عرض الموقع</Link></nav>
        <div className="admin-sidebar-bottom"><div className="admin-user"><span className="avatar">آ</span><div><strong>آدم القيسي</strong><small>مسؤول الموقع</small></div></div><button className="logout-button" onClick={handleLogout} disabled={loggingOut}><LogOut size={16} /> {loggingOut ? "جارٍ الخروج" : "خروج"}</button></div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar"><div><div className="eyebrow">لوحة التحكم / الأعمال</div><h1>إدارة المعرض</h1></div><div className="admin-topbar-meta"><span className="status-live"><i /> متصل الآن</span><Link href="/" className="mobile-site-link">عرض الموقع <ArrowRight size={15} /></Link></div></header>
        <div className="admin-content">
          <section className="admin-form-panel panel-card">
            <div className="panel-heading"><div><span className="panel-index">{editingId ? "02" : "01"}</span><h2>{editingId ? "تعديل العمل" : "إضافة عمل"}</h2></div>{editingId && <button className="close-edit" onClick={resetForm}><X size={17} /> إلغاء التعديل</button>}</div>
            <form onSubmit={handleSubmit} className="work-form">
              <label>اسم العمل<input value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="مثال: هوية بصرية لمشروع A1" required maxLength={160} /></label>
              <label>الوصف<textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="اكتب وصفاً مختصراً يعرّف بالعمل..." required maxLength={5000} rows={5} /></label>
              <label>صورة العمل
                <div className={`upload-box ${form.imageData ? "has-image" : ""}`}>
                  {form.imageData ? <><img src={form.imageData} alt="معاينة العمل" /><span className="upload-overlay">تغيير الصورة</span></> : <><ImagePlus size={25} /><strong>اختر صورة من جهازك</strong><small>PNG أو JPG أو WEBP / حتى 4MB</small></>}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleImage} />
                </div>
              </label>
              {error && <div className="form-error" role="alert">{error}</div>}
              {notice && <div className="form-success" role="status"><Check size={17} /> {notice}</div>}
              <button className="button button-primary button-full" type="submit" disabled={saving}>{saving ? <><span className="button-spinner" /> جارٍ الحفظ...</> : editingId ? <><Save size={18} /> حفظ التعديلات</> : <><Plus size={18} /> إضافة إلى المعرض</>}</button>
            </form>
          </section>

          <section className="admin-list-panel">
            <div className="list-heading"><div><span className="panel-index">03</span><h2>الأعمال الحالية</h2></div><span className="count-badge">{works.length} أعمال</span></div>
            {worksQuery.isLoading ? <div className="list-placeholder"><span className="loader" /></div> : works.length === 0 ? <div className="list-placeholder"><div className="empty-mark small">A1</div><p>لم تتم إضافة أعمال بعد.</p></div> : <div className="admin-work-list">{works.map(work => <article key={work.id} className="admin-work-row"><img src={work.imageData} alt="" /><div className="admin-work-info"><strong>{work.title}</strong><p>{work.description}</p></div><div className="row-actions"><button aria-label={`تعديل ${work.title}`} onClick={() => editWork(work)}><Pencil size={16} /></button><button aria-label={`حذف ${work.title}`} onClick={() => handleDelete(work.id)}><Trash2 size={16} /></button></div></article>)}</div>}
          </section>
        </div>
      </section>
    </main>
  );
}
