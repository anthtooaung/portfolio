import { useState, type ReactNode } from 'react';
import { ArrowUp, Backpack, Bug, Check, Code, Compass, Copy, EnvelopeSimple, Flower, Folder, GithubLogo, House, Leaf, LinkedinLogo, MagnifyingGlassPlus, MoonStars, Plant, Sparkle } from '@phosphor-icons/react';
import { IconButton } from '@/components/shared/IconButton';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TooltipProvider } from '@/components/ui/tooltip';
import { contact } from '@/lib/contact';
import './cartoon-prototype.css';
import bridge from './assets/ant-bridge.png';
import mushroom from './assets/ant-mushroom.png';
import dandelion from './assets/ant-dandelion.png';
import campfire from './assets/ant-campfire.png';
import dreaming from './assets/ant-dreaming.png';
import explorer from './assets/ant-explorer.png';

const nav = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'story', label: 'My story', icon: Leaf },
  { id: 'projects', label: 'Selected projects', icon: Folder },
  { id: 'skills', label: 'My toolkit', icon: Backpack },
  { id: 'contact', label: 'Get in touch', icon: EnvelopeSimple },
];
const projects = [
  { title: 'A little home on the web', category: 'PERSONAL PORTFOLIO', description: 'A place for my projects, my progress, and the things I learn along the way.', tags: ['React', 'TypeScript', 'Tailwind'], detail: 'A Markdown-driven portfolio built with React, TypeScript, Vite, and Tailwind CSS. Reusable shadcn/ui components provide a consistent foundation for navigation, dialogs, and accessible icon controls. This storybook design is a prototype for its next chapter.' },
  { title: 'Finding the story in data', category: 'ANALYTICS DASHBOARD', description: 'Turning a busy world of numbers into a clear, useful overview.', tags: ['React', 'TypeScript', 'Chart.js'], detail: 'An analytics dashboard described in the portfolio project content, featuring interactive charts, responsive layouts, and dark mode. The preview shown here is an illustrative design concept, not a live dashboard or a screenshot of the project.' },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-primary uppercase">{children}</p>;
}
function Illustration({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} width="1024" height="1024" loading="lazy" className={`h-auto w-full mix-blend-multiply ${className}`} />;
}
function SectionTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div><Eyebrow>{eyebrow}</Eyebrow><h2 className="text-4xl leading-tight tracking-tight md:text-5xl">{title}</h2>{children}</div>;
}

export default function Prototype() {
  const [selected, setSelected] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');

  async function copyEmail() {
    if (!contact.email) return;
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setCopyMessage('Email copied. Say hello anytime!');
    } catch {
      setCopyMessage('Copy the address below, or use the envelope to open your email app.');
    }
  }

  return (
    <TooltipProvider>
      <a href="#main" className="sr-only z-50 rounded-md bg-card p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-2">
            <IconButton label="Mr.Ant home" asChild className="rounded-full border border-primary/30 bg-secondary/50 text-primary"><a href="#home"><Bug aria-hidden="true" weight="duotone" /></a></IconButton>
            <span className="hidden font-serif text-2xl tracking-tight sm:block">mr.ant<span className="text-primary">.</span></span>
          </div>
          <nav aria-label="Main navigation" className="flex items-center gap-1 rounded-full border border-border bg-card/70 p-1 sm:gap-3 sm:px-3">
            {nav.map(({ id, label, icon: Icon }) => <IconButton key={id} label={label} className="rounded-full text-primary hover:bg-secondary" asChild><a href={`#${id}`}><Icon aria-hidden="true" weight="regular" /></a></IconButton>)}
          </nav>
          <span className="hidden text-xs tracking-widest text-muted-foreground uppercase lg:block">A developer's field notes</span>
        </div>
      </header>

      <main id="main">
        <section id="home" className="relative mx-auto grid max-w-6xl items-center gap-2 px-6 pt-12 pb-10 md:min-h-[650px] md:grid-cols-[1fr_1.1fr] md:px-8 md:pt-8">
          <div className="relative z-10">
            <div className="mb-6 flex items-center gap-2 text-sm text-primary"><Leaf aria-hidden="true" size={18} /> A small corner. A curious mind.</div>
            <h1 className="text-[3.4rem] leading-[1.06] tracking-[-0.045em] sm:text-7xl lg:text-[5.3rem]">Small steps.<br /><span className="relative text-primary italic">Thoughtful</span><br />things.</h1>
            <p className="mt-7 max-w-sm text-base leading-8 text-muted-foreground">Hi, I'm <strong className="font-medium text-foreground">Mr.Ant</strong>. I build web experiences with a little curiosity, a lot of care, and a belief that small things can make a difference.</p>
            <div className="mt-7 flex items-center gap-3">
              <IconButton label="Explore my projects" variant="default" className="size-12 rounded-xl border border-foreground/60 shadow-[3px_3px_0_#33382b]" asChild><a href="#projects"><Folder aria-hidden="true" /></a></IconButton>
              <IconButton label="Meet the developer" variant="outline" className="size-12 rounded-xl border-primary/40" asChild><a href="#story"><Compass aria-hidden="true" /></a></IconButton>
              <span className="ml-2 font-serif text-sm text-muted-foreground italic">Every good thing<br />starts somewhere.</span>
            </div>
          </div>
          <figure className="relative -mx-4 mt-2 md:-mr-8 md:-ml-10">
            <img src={bridge} alt="An adventurous ant crossing a woodland stream on a fallen branch" width="1024" height="1024" fetchPriority="high" className="h-auto w-full mix-blend-multiply" />
            <figcaption className="absolute right-3 bottom-2 -rotate-6 font-serif text-base text-primary italic sm:right-6 sm:bottom-6">One little step at a time.</figcaption>
          </figure>
        </section>

        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-3 border-y border-dashed border-primary/30 px-6 py-5 text-sm text-primary">
          <span className="flex items-center gap-2"><Code aria-hidden="true" /> Clean code</span><span className="flex items-center gap-2"><Plant aria-hidden="true" /> Thoughtful design</span><span className="flex items-center gap-2"><Sparkle aria-hidden="true" /> Always learning</span>
        </div>

        <section id="projects" className="mx-auto max-w-6xl px-6 py-20 md:px-8 md:py-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5"><SectionTitle eyebrow="Things I've made along the trail" title="A few little adventures." /><p className="max-w-56 text-sm leading-6 text-muted-foreground">Ideas explored, problems untangled, and lessons collected.</p></div>
          <div className="grid gap-7 md:grid-cols-2">
            {projects.map((project, index) => <Card key={project.title} className="group overflow-hidden rounded-[14px_9px_16px_8px] border-primary/35 bg-card shadow-[4px_4px_0_#e0e2cd]">
              <div className={`relative flex h-64 items-center justify-center overflow-hidden border-b border-primary/20 px-8 pt-7 sm:h-72 sm:px-12 ${index === 0 ? 'bg-[#e6ead7]' : 'bg-[#ede1c9]'}`} aria-hidden="true">
                <div className={`w-full overflow-hidden rounded-lg border border-primary/40 bg-background shadow-[7px_9px_0_#66754a22] ${index === 0 ? '-rotate-3' : 'rotate-3'}`}>
                  <div className="flex h-7 items-center gap-1.5 border-b border-primary/20 px-3">{[0,1,2].map(i => <span key={i} className="size-1.5 rounded-full border border-primary/60" />)}<span className="ml-auto text-[10px] text-primary">{index === 0 ? 'mr.ant / field notes' : 'the bigger picture'}</span></div>
                  {index === 0 ? <div className="flex h-44 items-center overflow-hidden px-5"><div className="w-1/2 font-serif text-2xl leading-tight">A little curious.<br /><span className="text-primary italic">Always building.</span><div className="mt-3 h-3 w-12 rounded-sm bg-primary" /></div><img src={explorer} alt="" width="1024" height="1024" loading="lazy" className="h-auto w-1/2 mix-blend-multiply" /></div> : <div className="flex h-44 gap-4 p-5"><div className="flex w-10 flex-col gap-4 border-r border-border pt-2">{[House,Folder,Plant].map((Icon,i)=><Icon key={i} size={14} className="text-primary" />)}</div><div className="flex-1"><div className="flex gap-2">{[0,1,2].map(i=><div key={i} className="h-8 flex-1 rounded border border-primary/20 bg-secondary" />)}</div><div className="mt-5 flex h-20 items-end justify-around border-b border-primary/40">{['h-6','h-12','h-9','h-16','h-14','h-20'].map((height,i)=><div key={i} className={`${height} w-[10%] rounded-t border border-primary/30 bg-primary/65`} />)}</div></div></div>}
                </div>
                <span className="absolute right-3 bottom-3 rotate-6 rounded-sm border border-primary/40 bg-card px-3 py-1 font-serif text-sm text-primary italic">{index === 0 ? 'A place to call home' : 'Clarity in the details'}</span>
              </div>
              <CardContent className="p-6 sm:p-8"><p className="mb-3 text-[11px] tracking-[0.15em] text-primary">{project.category}</p><h3 className="text-3xl tracking-tight">{project.title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{project.description}</p><div className="mt-5 flex items-center justify-between gap-3"><div className="flex flex-wrap gap-2">{project.tags.map(tag=><span key={tag} className="rounded border border-primary/20 bg-secondary/50 px-2 py-1 text-xs text-primary">{tag}</span>)}</div><IconButton label={`Read about ${project.title}`} variant="outline" className="shrink-0 rounded-full border-primary/30" onClick={()=>setSelected(index)}><MagnifyingGlassPlus aria-hidden="true" /></IconButton></div></CardContent>
            </Card>)}
          </div>
        </section>

        <section id="story" className="border-y border-border/70 bg-secondary/20">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-12 md:grid-cols-[.95fr_1fr] md:gap-16 md:px-8 md:py-16">
            <figure className="order-2 mx-auto max-w-md md:order-1"><Illustration src={mushroom} alt="The ant pauses beneath a mushroom and shares a quiet moment with a snail" /><figcaption className="text-center font-serif text-sm text-primary italic">There's always something to learn along the way.</figcaption></figure>
            <div className="order-1 md:order-2"><SectionTitle eyebrow="A little about the explorer" title="Curiosity is my compass." /><p className="mt-6 leading-8 text-muted-foreground">I'm a developer who enjoys making the web feel a little more useful, a little more intuitive, and a little more human.</p><p className="mt-4 leading-8 text-muted-foreground">From the first sketch to the final detail, I care about clean code and thoughtful experiences. I work with React, JavaScript, and Tailwind CSS — and keep learning with every project.</p><div className="mt-7 flex items-center gap-3 border-t border-dashed border-primary/25 pt-5"><Leaf aria-hidden="true" className="text-primary" size={24} /><p className="font-serif text-lg text-primary italic">Growing at my own pace. Building with purpose.</p></div></div>
          </div>
        </section>

        <section id="skills" className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-16 md:grid-cols-[1.2fr_1fr] md:gap-16 md:px-8 md:py-20">
          <div><SectionTitle eyebrow="Packed for the journey" title="A small but mighty toolkit." /><p className="mt-5 max-w-lg text-muted-foreground">The tools I reach for to turn a small idea into something that works beautifully.</p><div className="relative mt-8 rotate-[-1deg] rounded-lg border border-primary/30 bg-card p-6 shadow-[4px_5px_0_#e0e2cd]"><span aria-hidden="true" className="absolute -top-3 left-[40%] h-6 w-24 rotate-3 bg-[#d5c38d]/60" />{[{icon:Code,title:'Frontend',tools:'React · TypeScript · Tailwind CSS · shadcn/ui'},{icon:Folder,title:'Backend',tools:'Node.js · Express · PostgreSQL'},{icon:Backpack,title:'Everyday essentials',tools:'Git · GitHub · Vite · Figma'}].map(({icon:Icon,title,tools})=><div key={title} className="flex gap-4 border-b border-dashed border-border py-4 last:border-0"><Icon aria-hidden="true" size={24} className="mt-1 shrink-0 text-primary" /><div><h3 className="text-xl">{title}</h3><p className="mt-1 text-sm leading-7 text-muted-foreground">{tools}</p></div></div>)}</div></div>
          <figure className="mx-auto max-w-sm"><Illustration src={dandelion} alt="The ant climbs a yellow dandelion, reaching higher among floating seeds" /><figcaption className="-rotate-4 text-center font-serif text-base text-primary italic">A little higher, a little wiser.</figcaption></figure>
        </section>

        <section id="contact" className="mx-auto max-w-6xl px-6 pb-16 md:px-8">
          <div className="relative grid items-center gap-3 overflow-hidden rounded-[18px_10px_20px_12px] border border-primary/30 bg-[#ececda] p-7 shadow-[5px_5px_0_#dce0c8] md:grid-cols-[1fr_1fr] md:p-10">
            <div className="relative z-10"><Eyebrow>A place by the campfire</Eyebrow><h2 className="text-4xl leading-tight tracking-tight md:text-5xl">Good things begin<br />with a <em className="text-primary">hello.</em></h2><p className="mt-5 max-w-sm leading-8 text-muted-foreground">A project, an opportunity, or a good conversation. Pull up a little rock — I'd love to hear from you.</p><div className="mt-6 flex gap-3">{contact.email && <IconButton label="Send me an email" variant="default" className="rounded-full" asChild><a href={`mailto:${contact.email}`}><EnvelopeSimple aria-hidden="true" /></a></IconButton>}<IconButton label="Visit my GitHub (opens in a new tab)" variant="outline" className="rounded-full" asChild><a href="https://github.com/anthtooaung" target="_blank" rel="noopener noreferrer"><GithubLogo aria-hidden="true" /></a></IconButton><IconButton label="Visit my LinkedIn (opens in a new tab)" variant="outline" className="rounded-full" asChild><a href="https://www.linkedin.com/in/ant-htoo-aung-460006395/" target="_blank" rel="noopener noreferrer"><LinkedinLogo aria-hidden="true" /></a></IconButton>{contact.email && <IconButton label={copied ? 'Copy email again' : 'Copy email address'} variant="outline" className="rounded-full" onClick={copyEmail}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}</IconButton>}</div><p className="mt-4 text-sm break-all text-muted-foreground">{contact.email}</p><p role="status" className="mt-1 min-h-6 text-sm text-primary">{copyMessage}</p></div>
            <Illustration src={campfire} alt="The ant tends a campfire beside a leaf tent, surrounded by fireflies" className="mx-auto max-w-md" />
          </div>
        </section>

        <section className="mx-auto flex max-w-4xl flex-col items-center gap-1 px-6 pb-12 text-center sm:flex-row sm:gap-8 sm:text-left" aria-label="Until the next adventure"><Illustration src={dreaming} alt="The ant sleeps in an acorn beneath a starry sky" className="max-w-48 shrink-0" /><div><div className="mb-2 flex items-center justify-center gap-2 text-primary sm:justify-start"><MoonStars aria-hidden="true" /><span className="text-xs tracking-[0.15em] uppercase">Until the next adventure</span></div><h2 className="text-3xl">Rest. Dream. Build again.</h2><p className="mt-2 text-sm text-muted-foreground">Thanks for wandering through my little corner of the internet.</p></div><IconButton label="Back to the top" variant="outline" className="rounded-full sm:ml-auto" asChild><a href="#home"><ArrowUp aria-hidden="true" /></a></IconButton></section>
      </main>
      <footer className="border-t border-border"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-muted-foreground md:px-8"><p className="font-serif text-xl text-foreground">mr.ant.</p><p>Made with care, code & a little curiosity.</p><p>© {new Date().getFullYear()} Mr.Ant</p></div></footer>
      <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="rounded-xl p-7 sm:max-w-lg"><DialogHeader><DialogTitle className="pr-10 font-serif text-3xl">{selected !== null ? projects[selected].title : 'Project details'}</DialogTitle><DialogDescription className="pt-4 text-base leading-8">{selected !== null ? projects[selected].detail : ''}</DialogDescription></DialogHeader><div className="flex items-center gap-2 text-sm text-primary"><Flower aria-hidden="true" /> Built with care. Always growing.</div></DialogContent></Dialog>
    </TooltipProvider>
  );
}

