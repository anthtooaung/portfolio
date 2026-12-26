import { Services } from './Services';
import { HeadingWords } from '@/components/shared/HeadingWords';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { PaperPlaneTilt } from '@phosphor-icons/react';
import { AnimatedCta } from '@/components/shared/AnimatedCta';
import { api, useSite } from '@/lib/business';

function RequestForm() {
  const [params] = useSearchParams();
  const booking = params.has('book');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      await api('requests', 'POST', {
        name: data.get('name'),
        email: data.get('email'),
        message: data.get('message'),
        slot: booking ? new Date(String(data.get('slot'))).toISOString() : null,
      });
      setResult(
        booking
          ? 'Request received. Your call is pending confirmation by email.'
          : 'Thanks for your inquiry. I’ll follow up by email.',
      );
      form.reset();
    } catch (error) {
      setResult((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form id="request-form" onSubmit={submit} className="business-form">
      <div className="actions filters">
        <Link
          className="pill"
          aria-current={!booking ? 'page' : undefined}
          to="/#request-form"
        >
          Inquiry
        </Link>
        <Link
          className="pill"
          aria-current={booking ? 'page' : undefined}
          to="/?book=1#request-form"
        >
          Book a call
        </Link>
      </div>
      <label>
        Name
        <input required name="name" maxLength={100} autoComplete="name" />
      </label>
      <label>
        Email
        <input
          required
          type="email"
          name="email"
          maxLength={254}
          autoComplete="email"
        />
      </label>
      {booking && (
        <label>
          Preferred time · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          <input type="datetime-local" name="slot" required />
        </label>
      )}
      <label>
        Project details
        <textarea
          required
          name="message"
          maxLength={3000}
          rows={4}
          defaultValue={
            params.has('service')
              ? 'I’m interested in ' + params.get('service') + '. '
              : ''
          }
        />
      </label>
      <button type="submit" disabled={busy} className="pill sliding-cta">
        <AnimatedCta icon={PaperPlaneTilt}>
          {busy ? 'Sending…' : booking ? 'Request booking' : 'Send inquiry'}
        </AnimatedCta>
      </button>
      <div role="status">{result}</div>
    </form>
  );
}
export function ContactSection() {
  const {
    site: { contact, about },
  } = useSite();
  const { search } = useLocation();
  return (
    <section className="split" id="contact">
      <div>
        <h2><HeadingWords text={contact.heading} /></h2>
        <p>{contact.description}</p>
        <a href={'mailto:' + contact.email}>{contact.email}</a>
        <Services />
        <details>
          <summary>How I work</summary>
          <p>{about.planning}</p>
          <p>{about.development}</p>
          <p>{about.launch}</p>
        </details>
      </div>
      <RequestForm key={search} />
    </section>
  );
}
