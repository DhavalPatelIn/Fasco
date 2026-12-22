import Link from "next/link";

export type Crumb = { label: string; href?: string };

export function PageHeading({ title, crumbs = [{ label: title }], text }: { title: string; crumbs?: Crumb[]; text?: string }) {
  return (
    <div className="page-header wrap">
      <h1 className="page-header__title">{title}</h1>
      {crumbs.length > 0 && (
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol className="breadcrumb__list">
            {[{ label: "Home", href: "/" }, ...crumbs].map((crumb: Crumb, index) => (
              <li key={crumb.label} className="breadcrumb__item">
                {index > 0 && (
                  <svg className="breadcrumb__sep" width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M3 1l3.5 3.5L3 8" />
                  </svg>
                )}
                {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {text && <p className="section-intro mx-auto mt-5 max-w-154">{text}</p>}
    </div>
  );
}
