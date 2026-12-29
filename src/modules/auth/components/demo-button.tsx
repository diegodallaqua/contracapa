import { useState } from 'react';
import { messageOf } from '@/shared/api/http-client';
import { startDemo } from '../auth.api';
import { useAuth } from '../auth-context';

export function DemoButton() {
  const { signIn } = useAuth();
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState<string>();

  async function openDemo() {
    if (isOpening) return;

    setIsOpening(true);
    setError(undefined);
    try {
      signIn(await startDemo());
    } catch (cause) {
      setError(messageOf(cause));
      setIsOpening(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDemo}
        aria-disabled={isOpening || undefined}
        className="touch-target inline-block py-1 text-label-md text-primary hover:underline"
      >
        {isOpening ? 'Abrindo a demonstração…' : 'Explorar estante de demonstração'}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-label-md text-error">
          {error}
        </p>
      )}
    </>
  );
}
