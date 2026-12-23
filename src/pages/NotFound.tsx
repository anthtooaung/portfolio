import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
export function NotFound() {
  return (
    <section className="missing">
      <div>
        <span className="label">Error 404</span>
        <h1>Page not found</h1>
        <p>Check the URL or return to the portfolio.</p>
        <Link className="pill" to="/">
          <ArrowLeft />
          Back home
        </Link>
      </div>
    </section>
  );
}
