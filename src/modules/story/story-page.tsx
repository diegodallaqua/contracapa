import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/modules/auth/auth-context';
import { DemoButton } from '@/modules/auth/components/demo-button';
import { EntryLinks } from '@/modules/auth/components/entry-links';
import type { EntryState } from '@/modules/auth/route-guards';
import { LockedCard } from '@/modules/comments/components/locked-card';
import { ButtonLink } from '@/shared/components/button';
import { ClothCover } from '@/shared/components/cloth-cover';
import { Icon } from '@/shared/components/icon';
import { Page } from '@/shared/components/page';
import { PublicLayout } from '@/shared/components/public-layout';
import armchairs from '@/shared/images/armchairs.webp';
import { Chapter } from './components/chapter';
import { FrontCover } from './components/front-cover';
import { StoryBook } from './components/story-book';
import metamorphosis from './images/a-metamorfose.webp';
import desk from './images/desk.webp';
import library from './images/library.webp';
import umbrella from './images/umbrella.webp';

interface ChapterContent {
  title: string;
  text: ReactNode;
  picture: ReactNode;
}

const CHAPTERS: ChapterContent[] = [
  {
    title: 'Antes da primeira página',
    text: (
      <>
        Na dúvida se valia a pena comprar <cite>A&nbsp;Metamorfose</cite>, de Franz Kafka, abrir uma
        resenha para ajudar na decisão acabou revelando mais do que devia: o spoiler veio antes
        mesmo da leitura começar.
      </>
    ),
    picture: (
      <div className="flex h-full max-h-160 min-h-0 flex-col items-center">
        <img src={metamorphosis} alt="" className="min-h-0 flex-1 rounded-sm object-cover" />
        <div className="-mt-12 w-full max-w-md max-sm:*:p-4 sm:-mt-16">
          <LockedCard title="O que a resenha contou">
            Este não será liberado: se você ainda não leu, merece descobrir lendo.
          </LockedCard>
        </div>
      </div>
    ),
  },
  {
    title: 'Toda história começa na biblioteca',
    text: (
      <>
        O hábito da leitura começou aos 12 anos, na escola, durante os intervalos entre as aulas
        passados na biblioteca. Sair de lá com um livro emprestado virou rotina, abrindo caminho
        para títulos como <cite>Percy Jackson e os Olimpianos</cite>; <cite>Os Karas</cite>;{' '}
        <cite>Garrote, Menino Coragem</cite>; <cite>Sonata ao Luar</cite> e tantos outros.
      </>
    ),
    picture: <Plate src={library} />,
  },
  {
    title: 'Conversas arriscadas',
    text: 'Quem lê quer conversar. Ao buscar isso em fóruns comuns, os spoilers se mostraram tão frequentes que a participação acabou ficando de lado. Faltava um lugar que soubesse até onde cada pessoa leu.',
    picture: <Plate src={umbrella} />,
  },
  {
    title: 'A cara de um livro',
    text: 'A regra era simples: o leitor só vê comentários até a página em que está. O maior desafio foi fundamentar a identidade visual, buscando a calma de um livro aberto em vez da pressa de uma rede social. Daí vieram o tom de papel, o verde, o terracota e o marcador de página que acompanha o site inteiro.',
    picture: <Plate src={desk} />,
  },
  {
    title: 'Um lugar seguro',
    text: 'O Contracapa foi criado para oferecer um espaço confortável onde você possa compartilhar o que pensa e sente sobre um livro, sem medo de receber um spoiler no meio da leitura. Leia no seu ritmo. A conversa espera por você.',
    picture: <Plate src={armchairs} />,
  },
];

const SIGN_UP: EntryState = { mode: 'signup' };

/** Told as a book that opens and turns its pages while the reader scrolls. */
export function StoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <PublicLayout hasFooter={false} actions={!user && <EntryLinks />}>
      <Page title="A história por trás do Contracapa">
        <StoryBook turns={CHAPTERS.length + 1}>
          <FrontCover
            title="h1"
            className="rounded-r-md [--index:0] not-book:aspect-[18/25] not-book:h-[clamp(24rem,100svh-6rem,38rem)] not-book:max-w-full book:recto single:-inset-y-1.5 single:-right-1.5 single:left-0 spread:-top-2.5 spread:-right-4 spread:-bottom-3.5 spread:left-1/2"
          >
            <p
              aria-hidden="true"
              className="absolute bottom-4 flex flex-col items-center text-label-md not-book:hidden"
            >
              Role para abrir
              <Icon name="keyboard_arrow_down" className="size-5" />
            </p>
          </FrontCover>

          {CHAPTERS.map(({ title, text, picture }, index) => (
            <Chapter
              key={title}
              number={index + 1}
              numberOfChapters={CHAPTERS.length}
              title={title}
              picture={picture}
            >
              {text}
            </Chapter>
          ))}

          <ClothCover className="[--index:var(--turns)] not-book:aspect-[18/25] not-book:h-[clamp(24rem,100svh-6rem,38rem)] not-book:max-w-full not-spread:rounded-r-md not-spread:*:pl-[11cqw] single:recto single:-inset-y-1.5 single:-right-1.5 single:left-0 spread:verso spread:-top-2.5 spread:right-1/2 spread:-bottom-3.5 spread:-left-4 spread:rounded-l-md spread:*:pr-[11cqw]">
            <h2 className="mb-8 font-display text-[9cqw] leading-[1.15] font-bold tracking-[-0.015em] text-balance">
              A próxima página é sua.
            </h2>
            {user ? (
              <ButtonLink to="/estante" variant="secondary" size="extraLarge">
                Voltar para minha estante
              </ButtonLink>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <ButtonLink to="/entrar" state={SIGN_UP} variant="secondary" size="extraLarge">
                  Criar minha conta
                </ButtonLink>
                <DemoButton variant="onCover" onOpen={() => void navigate('/estante')} />
              </div>
            )}
          </ClothCover>
        </StoryBook>
      </Page>
    </PublicLayout>
  );
}

/** Pictures only repeat what the text says, so they are not described. */
function Plate({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt=""
      width={720}
      height={900}
      loading="lazy"
      className="h-full max-h-160 min-h-0 w-auto object-contain"
    />
  );
}
