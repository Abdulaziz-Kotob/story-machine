export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
      <main className="paper w-full max-w-3xl">
        <header className="flex items-center gap-4 border-b border-line bg-[#fffdf7] px-6 py-4">
          <span className="font-serif text-2xl font-bold">آلة القصص</span>
        </header>

        <section className="px-6 py-10 sm:px-10">
          <h1 className="text-3xl text-ink sm:text-4xl">آلة القصص</h1>
          <p className="mt-3 max-w-xl text-lg text-ink-2">
            مرحبًا بك. هذه الصفحة الرئيسية مُنسّقة بنظام التصميم الخاص بالمشروع.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#" className="btn btn-sun">
              ابدأ
            </a>
            <a href="#" className="btn btn-ghost">
              تعرّف أكثر
            </a>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="card">
              <h3 className="text-lg text-ink">بطاقة</h3>
              <p className="text-sm text-ink-2">مثال على بطاقة بخلفية ورقية وحواف ناعمة.</p>
              <span className="badge ok mt-2 w-fit">جاهز</span>
            </div>
            <div className="card">
              <h3 className="text-lg text-ink">حقل إدخال</h3>
              <input className="input mt-2" placeholder="اكتب هنا…" aria-label="حقل إدخال" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
