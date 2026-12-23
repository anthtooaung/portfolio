import { Portrait } from './Portrait';
import { ChartBar, Globe } from '@phosphor-icons/react';

function DashboardPreview() {
  return (
    <div className="dashboard-preview">
      <strong>
        <ChartBar weight="fill" /> Analytics
      </strong>
      <div className="chart">
        {[32, 45, 37, 54, 60, 43, 65, 48, 74, 82, 65, 94].map((height, i) => (
          <i key={i} style={{ height: height + '%' }} />
        ))}
      </div>
    </div>
  );
}

export function ProjectPreview({ slug }: { slug: string }) {
  return (
    <div className={'preview ' + slug} aria-hidden="true">
      <div className="browser-frame">
        <div className="browser-top">
          <i />
          <i />
          <i />
        </div>
        {slug === 'dashboard' ? (
          <DashboardPreview />
        ) : slug === 'portfolio' ? (
          <div className="portfolio-preview">
            <div>
              Mr.Ant
              <strong>
                Ant Htoo Aung<span>.</span>
              </strong>
              <small>Full-Stack Developer</small>
            </div>
            <Portrait />
          </div>
        ) : (
          <Globe size={60} />
        )}
      </div>
    </div>
  );
}
