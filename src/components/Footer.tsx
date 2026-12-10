export function Footer() {
  return (
    <footer id="about" className="border-t border-[#eeece7] bg-[#faf9f6]">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-7 text-[11px] text-[#85857d] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span className="font-semibold tracking-[-.02em] text-[#596054]">form &amp; field</span>
        <span>Thoughtful things for the everyday.</span>
        <span>© {new Date().getFullYear()} Form &amp; Field</span>
      </div>
    </footer>
  )
}
