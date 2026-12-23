import { Link } from 'react-router-dom';
import { useSite } from '@/lib/business';

export function Portrait({ hero = false }: { hero?: boolean }) {
  return (
    <span className="portrait-photo">
      <img
        src="/ant-htoo-aung.webp"
        alt={hero ? 'Ant Htoo Aung looking toward the sun' : ''}
        fetchPriority={hero ? 'high' : 'auto'}
      />
    </span>
  );
}

export function Brand() {
  const { site } = useSite();
  return (
    <Link className="brand" to="/">
      <img className="portrait-logo" src="/avatar.webp" width="48" height="48" alt="" />
      {site.home.brand}
    </Link>
  );
}
