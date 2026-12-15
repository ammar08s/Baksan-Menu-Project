export default function MenuHeader() {
  return (
    <header className="mx-auto flex max-w-3xl items-center justify-between px-4 pb-4 pt-7 sm:px-6">
      <a className="inline-flex items-center gap-2 text-cocoa no-underline" href="#menu-top" aria-label="Baksan menü başlangıcı">
        <span className="grid size-9 place-items-center rounded-full border border-baksan-gold font-serif text-xl text-baksan-red" aria-hidden="true">
          B
        </span>
        <span className="font-serif text-2xl font-bold tracking-tight">Baksan</span>
      </a>
      <h1 className="m-0 text-[10px] font-bold tracking-[0.16em] text-baksan-gold">TATLI MENÜSÜ</h1>
    </header>
  )
}