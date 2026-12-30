import { Icon } from './icon';

/** Where the header of a phone has other things, there is only room for the name or the symbol. */
export function Brand({ isCompactOnPhones = false }: { isCompactOnPhones?: boolean }) {
  return (
    <>
      <Icon
        name="auto_stories"
        className={`size-6 text-primary ${isCompactOnPhones ? 'min-[22rem]:max-sm:hidden' : ''}`}
      />
      <span
        className={`font-display text-headline-md ${isCompactOnPhones ? 'max-sm:text-title-md max-[22rem]:sr-only' : ''}`}
      >
        Contracapa
      </span>
    </>
  );
}
