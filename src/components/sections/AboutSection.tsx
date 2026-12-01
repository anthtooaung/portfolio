import { AnimatedIllustration } from '@/components/shared/AnimatedIllustration';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getSection } from '@/lib/markdown';

interface AboutCard {
  title: string;
  description: string;
}

export function AboutSection() {
  const aboutData = getSection('home/about.md');
  if (!aboutData) return null;

  const cards: AboutCard[] = (aboutData.meta.cards as AboutCard[]) || [];

  return (
    <section
      id="about"
      className="day-sky flex flex-col py-12 md:py-14 lg:min-h-[calc(100svh-69px)] lg:py-6"
    >
      <div className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-6 md:pl-10 md:pr-20">
        <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.9fr_1.15fr] lg:gap-10">
          {/* Illustration column */}
          <figure className="order-2 text-center lg:order-none">
            <AnimatedIllustration scene="rain"
              src="/assets/ant-mushroom.png"
              alt="Illustration of the ant resting beneath a terracotta mushroom in the rain beside a friendly snail"
              width={1024}
              height={1024}
              loading="lazy"
              className="illustration mx-auto h-auto max-h-[54svh] w-full max-w-[300px] object-contain sm:max-w-[360px] lg:max-w-[min(410px,54svh)]"
            />
            <figcaption className="font-hand mt-1.5 inline-block -rotate-2 text-[1.25rem] font-semibold leading-snug text-moss">
              &ldquo;There&apos;s always something to learn along the way.&rdquo;
            </figcaption>
          </figure>

          {/* Copy & Field Cards column */}
          <div>
            <span className="eyebrow-label mb-2">About the Explorer</span>
            <h2 className="font-serif text-[clamp(1.85rem,3.4vw,2.65rem)] font-bold leading-[1.1] text-ink">
              Curiosity is my compass.
            </h2>

            <div className="prose mt-2.5 max-w-[560px] text-[0.95rem] leading-[1.62] text-ink-soft prose-p:my-0 prose-p:text-ink-soft">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {aboutData.content}
              </ReactMarkdown>
            </div>

            <div className="mt-4 grid gap-3">
              {cards.map((card, i) => (
                <Card
                  key={card.title}
                  className="hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-ink-hover"
                >
                  <CardHeader className="px-4.5 pt-3.5 pb-1">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex size-6.5 shrink-0 items-center justify-center rounded-lg bg-terracotta-pale font-mono text-[0.74rem] font-semibold text-terracotta">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <CardTitle className="text-[1.06rem] leading-snug">
                        {card.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="px-4.5 pb-3.5 pt-0">
                    <p className="text-[0.88rem] leading-[1.55] text-ink-soft">
                      {card.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
