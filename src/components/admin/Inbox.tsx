import { ArrowClockwise, EnvelopeSimple } from '@phosphor-icons/react';
import { api } from '@/lib/business';
import { useState } from 'react';
export interface RequestEntry {
  id: number;
  name: string;
  email: string;
  message: string;
  slot: string | null;
  status: string;
  created: string;
}

export function Inbox({
  entries,
  refresh,
}: {
  entries: RequestEntry[];
  refresh: () => Promise<void>;
}) {
  const [error, setError] = useState('');
  async function change(id: number, status: string) {
    setError('');
    try {
      await api('requests/' + id, 'PATCH', { status });
      await refresh();
    } catch (error) {
      setError((error as Error).message);
    }
  }
  return (
    <div className="inbox">
      <button onClick={refresh}>
        <ArrowClockwise />
        Refresh
      </button>
      {error && <p role="alert">{error}</p>}
      {!entries.length && <p>No requests yet.</p>}
      {entries.map((entry) => (
        <article key={entry.id}>
          <time>
            Received{' '}
            {new Date(entry.created.replace(' ', 'T') + 'Z').toLocaleString()}
          </time>
          <h3>{entry.name}</h3>
          {entry.slot && (
            <strong>
              {new Date(entry.slot).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}{' '}
              · {Intl.DateTimeFormat().resolvedOptions().timeZone} · 30 min
            </strong>
          )}
          <p>{entry.message}</p>
          <div className="actions">
            <a href={'mailto:' + encodeURIComponent(entry.email)}>
              <EnvelopeSimple />
              {entry.email}
            </a>
            <select
              aria-label={'Status for ' + entry.name}
              value={entry.status}
              onChange={(event) => change(entry.id, event.target.value)}
            >
              {(entry.slot
                ? ['New', 'Confirmed', 'Declined', 'Completed']
                : ['New', 'Replied', 'Closed']
              ).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>
        </article>
      ))}
    </div>
  );
}
