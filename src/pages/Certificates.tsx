import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, ArrowSquareOut, Trophy, SquaresFour, GithubLogo, Sparkle, Code } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { IconButton } from '@/components/shared/IconButton';
import { PdfViewer } from '@/components/shared/PdfViewer';
import { getCertificates, getSkills, getCertificatesBySkill, type Certificate } from '@/lib/certs';

export function CertificatesPage() {
  const { skill } = useParams<{ skill: string }>();
  const [viewerCert, setViewerCert] = useState<Certificate | null>(null);

  const skills = getSkills();
  const activeSkill = skill ? skills.find((s) => s.slug === skill) : null;
  const certs = skill ? getCertificatesBySkill(skill) : getCertificates();


  return (
    <div className="min-h-screen bg-background py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-4">
        {/* Back link */}
        <IconButton label="Back to home" className="mb-8" asChild>
          <Link to="/"><ArrowLeft aria-hidden="true" /></Link>
        </IconButton>

        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-xs text-primary font-medium mb-4">
            <Trophy weight="bold" className="size-3.5" />
            {activeSkill ? activeSkill.name : 'Certificates'}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
            {activeSkill ? `${activeSkill.name} Certificates` : 'My Certificates'}
          </h1>
          <p className="text-muted-foreground max-w-lg">
            {activeSkill
              ? `View and download my ${activeSkill.name} certifications.`
              : 'View and download my professional certifications.'}
          </p>
        </div>

        <nav aria-label="Filter certificates by skill" className="mb-8 flex flex-wrap gap-2">
          <IconButton label="All certificates" variant={!skill ? 'default' : 'outline'} asChild>
            <Link to="/certificates" aria-current={!skill ? 'page' : undefined}>
              <SquaresFour aria-hidden="true" />
            </Link>
          </IconButton>
          {skills.map((item) => {
            const Icon = item.slug === 'git-github' ? GithubLogo : item.slug === 'anthropic' ? Sparkle : Code;
            return (
              <IconButton key={item.slug} label={`${item.name} certificates`} variant={skill === item.slug ? 'default' : 'outline'} asChild>
                <Link to={`/certificates/${item.slug}`} aria-current={skill === item.slug ? 'page' : undefined}>
                  <Icon aria-hidden="true" />
                </Link>
              </IconButton>
            );
          })}
        </nav>

        {/* Certificate grid */}
        {certs.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground text-sm">
            No certificates found for this skill.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {certs.map((cert) => (
              <Card
                key={cert.id}
                className="group rounded-xl border bg-card p-3 flex flex-col hover:border-primary/30 hover:bg-card/80 transition-all duration-200"
              >
                {/* PDF Preview */}
                <div className="mb-3 aspect-[4/3] w-full overflow-hidden rounded-lg border bg-muted">
                  <object
                    data={cert.pdf}
                    type="application/pdf"
                    className="w-full h-full"
                    aria-label={cert.title}
                    tabIndex={-1}
                  >
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs p-2 text-center">
                      {cert.title}
                    </div>
                  </object>
                </div>

                {/* Certificate name */}
                <h2 className="text-sm font-semibold truncate mb-3">{cert.title}</h2>

                {/* Action buttons */}
                <div className="flex items-center gap-2 mt-auto">
                  <IconButton label={`Open ${cert.title}`} variant="outline" onClick={() => setViewerCert(cert)}>
                    <ArrowSquareOut aria-hidden="true" />
                  </IconButton>
                  <IconButton label={`Download ${cert.title}`} variant="default" asChild>
                    <a href={cert.pdf} download><Download aria-hidden="true" /></a>
                  </IconButton>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Footer note */}
        <p className="mt-10 text-center text-xs text-muted-foreground">
          {certs.length} certificate{certs.length !== 1 ? 's' : ''} total
        </p>
      </div>

      {/* PDF Viewer Modal */}
      <PdfViewer
        src={viewerCert?.pdf ?? ''}
        title={viewerCert?.title ?? ''}
        open={viewerCert !== null}
        onOpenChange={(open) => { if (!open) setViewerCert(null); }}
      />
    </div>
  );
}
