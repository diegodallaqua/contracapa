import { ButtonLink } from '@/shared/components/button';
import type { EntryState } from '../route-guards';

const LOGIN: EntryState = { mode: 'login' };
const SIGN_UP: EntryState = { mode: 'signup' };

/** Ways into the club, always in the header of the pages that present it. */
export function EntryLinks() {
  return (
    <>
      <ButtonLink
        to="/entrar"
        state={LOGIN}
        variant="secondary"
        size="small"
        className="max-sm:border-transparent max-sm:px-2"
      >
        Entrar
      </ButtonLink>
      <ButtonLink to="/entrar" state={SIGN_UP} size="small" className="max-sm:px-3">
        Criar conta
      </ButtonLink>
    </>
  );
}
