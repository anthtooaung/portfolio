import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowSquareOut,
  Download,
  Trophy,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IconButton } from '@/components/shared/IconButton';
import { PdfViewer } from '@/components/shared/PdfViewer';
import {
  getCertificates,
  getCertificatesBySkill,
  getSkills,
  type Certificate,
} from '@/lib/certs';

export function CertificatesPage() {
  const { skill } = useParams<{ skill: string }>();
  const navigate = useNavigate();
  const [viewerCert, setViewerCert] = useState<Certificate | null>(null);

  const skills = getSkills();
  const activeSkill = skill ? skills.find((s) => s.slug === skill) : null;
  const certs = skill ? getCertificatesBySkill(skill) : getCertificates();

  const handleTabChange = (value: string) => {
    if (value === 'all') {
      navigate('/certificates');
    } else {
      navigate(`/certificates/${value}`);
    }
  };

  return (
    <div className="py-14 md:py-20">
      <div className="mx-auto max-w-[1120px] px-6">
        <Button variant="outline" size="sm" asChild className="mb-8">
          <Link to="/">
            <ArrowLeft weight="bold" aria-hidden="true" />
            Back to Home
          </Link>
        </Button>

        {/* Header */}
        <div className="mb-10">
          <Badge variant="dandelion" className="mb-4">
            <Trophy weight="bold" className="size-3.5" aria-hidden="true" />
            {activeSkill ? activeSkill.name : 'Verified Milestones'}
          </Badge>
          <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.3rem)] font-bold leading-[1.1] text-ink">
            {activeSkill ? `${activeSkill.name} Certificates` : 'My Certificates'}
          </h1>
          <p className="mt-3 max-w-lg text-[1.02rem] leading-[1.75] text-ink-soft">
            {activeSkill
              ? `View and download my ${activeSkill.name} certifications.`
              : 'View and download my professional certifications.'}
          </p>
        </div>

        {/* Skill Filter Tabs (Radix Tabs) */}
        <div className="mb-8">
          <Tabs value={skill ?? 'all'} onValueChange={handleTabChange}>
            <TabsList aria-label="Filter certificates by skill">
              <TabsTrigger value="all">All Certificates</TabsTrigger>
              {skills.map((item) => (
                <TabsTrigger key={item.slug} value={item.slug}>
                  {item.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Certificate grid */}
        {certs.length === 0 ? (
          <Card interactive={false} className="p-12 text-center text-sm text-ink-soft">
            No certificates found for this skill.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {certs.map((cert) => {
              const skillMeta = skills.find((s) => s.slug === cert.skill);
              const badgeVariant =
                cert.skill === 'anthropic'
                  ? 'terracotta'
                  : cert.skill === 'git-github'
                    ? 'stream'
                    : 'default';
              const cardTone =
                cert.skill === 'anthropic'
                  ? 'clay'
                  : cert.skill === 'git-github'
                    ? 'stream'
                    : 'moss';

              return (
                <Card
                  key={cert.id}
                  tone={cardTone}
                  className="group flex flex-col p-4"
                >
                  {/* PDF Preview */}
                  <div className="mb-4 aspect-[4/3] w-full overflow-hidden rounded-lg border border-border-soft bg-paper-warm">
                    <object
                      data={cert.pdf}
                      type="application/pdf"
                      className="size-full"
                      aria-label={cert.title}
                      tabIndex={-1}
                    >
                      <div className="flex size-full items-center justify-center p-3 text-center text-xs text-ink-muted">
                        {cert.title}
                      </div>
                    </object>
                  </div>

                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Badge variant={badgeVariant}>
                      {skillMeta?.name || cert.skill}
                    </Badge>
                    <span className="font-mono text-xs text-ink-muted">
                      {cert.issuedDate}
                    </span>
                  </div>

                  <h2 className="mb-4 truncate font-serif text-lg font-bold text-ink">
                    {cert.title}
                  </h2>

                  <div className="mt-auto flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewerCert(cert)}
                    >
                      <ArrowSquareOut weight="bold" aria-hidden="true" />
                      Open
                    </Button>
                    <IconButton
                      label={`Download ${cert.title}`}
                      variant="default"
                      className="size-9"
                      asChild
                    >
                      <a href={cert.pdf} download>
                        <Download aria-hidden="true" weight="bold" />
                      </a>
                    </IconButton>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <p className="mt-10 text-center font-mono text-xs text-ink-muted">
          {certs.length} certificate{certs.length !== 1 ? 's' : ''} total
        </p>
      </div>

      <PdfViewer
        src={viewerCert?.pdf ?? ''}
        title={viewerCert?.title ?? ''}
        open={viewerCert !== null}
        onOpenChange={(open) => {
          if (!open) setViewerCert(null);
        }}
      />
    </div>
  );
}
