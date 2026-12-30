const NAV = [['/work', 'Work'], ['/apps', 'Apps'], ['/blog', 'Writing'], ['/about', 'About'], ['/contact', 'Contact']] as const
export type Section = (typeof NAV)[number][0]

/** Menu, content and footer of every inner page. Each section's layout.tsx says where it is, so the menu can mark it without client code. */
export default function Shell({ at, children }: { at?: Section; children: React.ReactNode }) {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    {/* plain links: the home page is a film without React, so every step is a normal page load */}
    <header className="bar">
      <a className="home" href="/">Animesh<span>&nbsp;Basak</span></a>
      <nav aria-label="Main">{NAV.map(([href, label]) => <a key={href} href={href} aria-current={href === at ? 'true' : undefined}>{label}</a>)}</nav>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer><div><p>Animesh Basak, Lead Frontend Engineer, New Delhi.</p><a href="https://www.linkedin.com/in/animeshbasak">LinkedIn</a><a href="https://github.com/animeshbasak">GitHub</a><a href="/resume.pdf">Résumé</a><a href="/">Watch the film</a></div></footer>
  </>
}
