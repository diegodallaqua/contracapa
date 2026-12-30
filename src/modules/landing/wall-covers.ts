/** Books on the wall, all of them in the public domain, in an order that mixes the colors well. */
const BOOKS = [
  'dom-casmurro',
  'moby-dick',
  'o-primo-basilio',
  'frankenstein',
  'um-estudo-em-vermelho',
  'os-sertoes',
  'jane-eyre',
  'iracema',
  'dracula',
  'o-cortico',
  'a-metamorfose',
  'os-lusiadas',
  'os-maias',
  'crime-e-castigo',
  'macunaima',
  'quincas-borba',
  'dom-quixote',
  'vinte-mil-leguas-submarinas',
  'o-guarani',
  'memorias-postumas-de-bras-cubas',
  'o-morro-dos-ventos-uivantes',
  'amor-de-perdicao',
  'alice-no-pais-das-maravilhas',
  'triste-fim-de-policarpo-quaresma',
  'o-ateneu',
  'a-moreninha',
  'orgulho-e-preconceito',
  'os-miseraveis',
  'o-retrato-de-dorian-gray',
  'memorias-de-um-sargento-de-milicias',
] as const;

const files = import.meta.glob<string>('./covers/*.webp', { eager: true, import: 'default' });

/** Address of the drawing that the site has for the cover of a book. */
export function coverOf(book: (typeof BOOKS)[number]): string {
  const url = files[`./covers/${book}.webp`];
  if (!url) throw new Error(`The cover of ${book} is missing.`);
  return url;
}

export const wallCovers = BOOKS.map(coverOf);
