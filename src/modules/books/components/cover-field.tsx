import { useEffect, useRef, useState } from 'react';
import { buttonClasses } from '@/shared/components/button-classes';
import { FieldLayout } from '@/shared/components/fields';
import { useControl } from '@/shared/components/form-context';
import { Icon } from '@/shared/components/icon';
import { ItemAction } from '@/shared/components/item-action';
import { COVER_TYPES } from '../books.schemas';
import { BookCover } from './book-cover';

const HINT = 'JPEG, PNG ou WebP de até 10 MB.';

/** Chooses an image of the computer or of the phone and shows how it looks as a cover. */
export function CoverField({ savedCover = null }: { savedCover?: string | null }) {
  const control = useControl({ name: 'cover', hint: HINT, required: false });
  const input = useRef<HTMLInputElement>(null);
  const [coverUrl, setCoverUrl] = useState(savedCover);
  const [preview, setPreview] = useState<string | null>(null);
  const shownCover = preview ?? coverUrl;

  useEffect(() => () => URL.revokeObjectURL(preview ?? ''), [preview]);

  function remove() {
    if (input.current) input.current.value = '';
    setPreview(null);
    setCoverUrl(null);
    input.current?.focus();
  }

  return (
    <FieldLayout id={control.id} label="Capa (opcional)" hint={HINT}>
      <input type="hidden" name="coverUrl" value={coverUrl ?? ''} />
      <div className="flex items-center gap-4">
        <BookCover coverUrl={shownCover} className="h-20 w-14" />
        <div className="flex flex-wrap items-center gap-2">
          <label
            className={buttonClasses({
              variant: 'neutral',
              size: 'small',
              className:
                'relative cursor-pointer outline-offset-2 outline-primary has-focus-visible:outline-2',
            })}
          >
            <Icon name="add_photo_alternate" className="size-4.5" />
            {shownCover ? 'Trocar imagem' : 'Escolher imagem'}
            <input
              ref={input}
              type="file"
              accept={COVER_TYPES.join(',')}
              className="sr-only"
              onChange={({ target }) => {
                const [image] = target.files ?? [];
                setPreview(image ? URL.createObjectURL(image) : null);
              }}
              {...control}
            />
          </label>
          {shownCover && (
            <ItemAction icon="delete" label="Remover" target="capa" onClick={remove} />
          )}
        </div>
      </div>
    </FieldLayout>
  );
}
