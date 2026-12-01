import { AnimatedIllustration } from '@/components/shared/AnimatedIllustration';
import { ArrowUp } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IconButton } from '@/components/shared/IconButton';

interface TrailNote {
  meta: string;
  title: string;
  description: string;
}

const TRAIL_NOTES: TrailNote[] = [
  {
    meta: 'Development Note · 2 min read',
    title: 'A portfolio that grows with me',
    description:
      'Keeping writing separate from layout with Markdown-driven content and reusable React sections so updates stay effortless.',
  },
  {
    meta: 'Interface Note · 2 min read',
    title: 'Simple navigation, clear intentions',
    description:
      'Focusing on the essential sections with accessible labels, calm typography, and smooth visual feedback as you explore.',
  },
  {
    meta: 'Design Note · 2 min read',
    title: 'A little personality goes a long way',
    description:
      'Warm cream paper, moss green accents, and hand-painted ant illustrations give the page character while keeping the work front and center.',
  },
];

export function ContentSection() {
  return (
    <>
      {/* Content Section — Notes from the Trail */}
      <section
        id="content"
        className="day-sky flex flex-col py-10 md:py-12 lg:min-h-[calc(100svh-69px)] lg:py-6"
      >
        <div className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-6 md:pl-10 md:pr-20">
          <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.86fr_1.14fr] lg:gap-10">
            <div>
              <span className="eyebrow-label mb-2">
                Content · Notes from the Trail
              </span>
              <h2 className="font-serif text-[clamp(1.85rem,3.4vw,2.65rem)] font-bold leading-[1.1] text-ink">
                A few things worth sharing.
              </h2>
              <p className="mt-2.5 max-w-[440px] text-[0.95rem] leading-[1.65] text-ink-soft">
                Small notes on how this portfolio is built, and the choices
                behind its design.
              </p>
              <figure className="mt-4 max-w-[260px] lg:max-w-[min(300px,38svh)]">
                <AnimatedIllustration scene="campfire"
                  src="/assets/ant-campfire.png"
                  alt="Illustration of the ant sitting by a warm campfire beside a leaf tent surrounded by glowing fireflies"
                  width={1024}
                  height={1024}
                  loading="lazy"
                  className="illustration h-auto max-h-[38svh] w-full object-contain"
                />
              </figure>
            </div>

            <div className="flex flex-col gap-3">
              {TRAIL_NOTES.map((note) => (
                <Card
                  key={note.title}
                  className="hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-moss hover:shadow-ink-hover"
                >
                  <CardHeader className="px-5 pt-4 pb-1">
                    <p className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-moss">
                      {note.meta}
                    </p>
                    <CardTitle className="text-[1.18rem] leading-[1.22]">
                      {note.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4 pt-0">
                    <p className="text-[0.89rem] leading-[1.58] text-ink-soft">
                      {note.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing Band — Starry Night Acorn */}
      <section className="night-footer night-landscape pb-14" aria-label="Until the next adventure">
        <div className="night-sky" aria-hidden="true">
          <span className="night-moon" />
          {Array.from({ length: 28 }, (_, index) => (
            <span key={`star-${index}`} className="night-star" style={{ left: `${(index * 37 + 3) % 98}%`, top: `${18 + (index * 17) % 65}%`, animationDelay: `${index % 5}s` }} />
          ))}
          {Array.from({ length: 9 }, (_, index) => (
            <span key={`firefly-${index}`} className="night-firefly" style={{ left: `${(index * 23 + 7) % 96}%`, bottom: `${5 + (index * 11) % 32}%`, animationDelay: `${index * -0.7}s` }} />
          ))}
        </div>
        <div className="relative z-10 mx-auto max-w-[1040px] px-6 md:pl-10 md:pr-20">
          <div className="mx-auto flex max-w-[880px] flex-col items-center justify-between gap-8 px-6 py-6 text-center sm:flex-row sm:px-8 sm:text-left">
            <AnimatedIllustration scene="dream"
              src="/assets/ant-dreaming.png"
              alt="Illustration of the ant sleeping peacefully in an acorn bed beneath a starry crescent moon sky"
              width={1024}
              height={1024}
              loading="lazy"
              className="w-[190px] shrink-0 rounded-[50%]"
            />
            <div className="flex-1">
              <span className="eyebrow-label mb-1.5 text-stream before:bg-stream/60">
                Until the Next Adventure
              </span>
              <h2 className="mt-1 font-serif text-[1.9rem] font-bold text-ink">
                Rest. Dream. Build again.
              </h2>
              <p className="mt-1.5 text-[0.95rem] text-ink-soft">
                Thanks for wandering through my little corner of the internet.
              </p>
            </div>
            <IconButton label="Back to top" variant="outline" asChild>
              <a href="#home">
                <ArrowUp weight="bold" aria-hidden="true" />
              </a>
            </IconButton>
          </div>
        </div>
      </section>
    </>
  );
}
