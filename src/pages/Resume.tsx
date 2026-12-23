import { Link } from 'react-router-dom';
import { Printer, Certificate } from '@phosphor-icons/react';
import { useSite } from '@/lib/business';

export function ResumePage() {
  const {
    site: { resume, contact },
  } = useSite();
  return (
    <div className="resume">
      <section>
        <span className="label">{resume.title}</span>
        <h1>Ant Htoo Aung</h1>
        <p>{resume.subtitle}</p>
        <div className="actions">
          <a href={'mailto:' + contact.email}>{contact.email}</a>
          <button className="pill" onClick={() => window.print()}>
            <Printer />
            Print / Save PDF
          </button>
        </div>
      </section>
      {resume.sections.map(({ heading, items }) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {items.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              {'period' in item && (
                <strong>
                  {item.organization} · {item.period}
                </strong>
              )}
              <ul>
                {item.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      ))}
      <Link className="pill" to="/certificates">
        <Certificate />
        View certificates
      </Link>
    </div>
  );
}
