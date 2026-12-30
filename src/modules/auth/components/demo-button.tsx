import { useState } from 'react';
import { messageOf } from '@/shared/api/http-client';
import { Button } from '@/shared/components/button';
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
    <div className="flex flex-col gap-2">
      <Button variant="secondary" size="extraLarge" isLoading={isOpening} onClick={openDemo}>
        {isOpening ? 'Abrindo a demonstração…' : 'Explorar estante de demonstração'}
      </Button>
      {error && (
        <p role="alert" className="rounded bg-surface p-2 text-label-md text-error">
          {error}
        </p>
      )}
    </div>
  );
}
