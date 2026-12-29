import type { ReactNode } from 'react';

export const MAIN_ID = 'conteudo';

interface PageProps {
  title: string;
  className?: string;
  children: ReactNode;
}

/** Main area of each screen, which can receive the focus but does not stop the Tab key. */
export function Page({ title, className = '', children }: PageProps) {
  return (
    <>
      <title>{`${title} - Contracapa`}</title>
      <main id={MAIN_ID} tabIndex={-1} className={`w-full outline-none ${className}`}>
        {children}
      </main>
    </>
  );
}

interface PageHeadingProps {
  title: string;
  description: string;
}

export function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="font-display text-headline-lg md:text-display-lg">{title}</h1>
      <p className="text-body-md text-on-surface-muted lg:text-body-lg">{description}</p>
    </div>
  );
}
