import { HeadingWords } from '@/components/shared/HeadingWords';
import {
  Browser,
  Stack,
  Speedometer,
  ArrowUpRight,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { useSite } from '@/lib/business';
const icons = [Browser, Stack, Speedometer];
export function Services() {
  const { site } = useSite();
  return (
    <div id="services">
      <h3><HeadingWords text={site.home.servicesHeading} /></h3>
      <div className="services">
        {site.services.map(({ title, description }, i) => {
          const Icon = icons[i % icons.length];
          return (
            <Link
              key={i}
              to={'/?service=' + encodeURIComponent(title) + '#request-form'}
            >
              <Icon weight="duotone" />
              <div><h4>{title}</h4><p>{description}</p></div>
              <ArrowUpRight />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
