import { useState, type FormEvent } from 'react';
import { FloppyDisk, Plus, Trash } from '@phosphor-icons/react';
import { api, useSite, type PageKey } from '@/lib/business';

const label = (key: string) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase());
type Fields = string | { [key: string]: Fields } | Fields[];
function EditorFields({
  value,
  name,
  path,
}: {
  value: Fields;
  name: string;
  path: string;
}) {
  if (typeof value === 'string') {
    const multiline = value.includes('\n') || value.length > 70 ||
      ['description', 'introduction', 'planning', 'development', 'launch', 'subtitle'].includes(name);
    const props = { required: true, maxLength: 2000, name: path, defaultValue: value };
    return (
      <label className={multiline ? 'long-field' : undefined}>
        {label(name)}
        {multiline ? <textarea {...props} rows={3} /> : <input {...props} />}
      </label>
    );
  }
  const fields = Object.entries(value).map(([key, child]) => (
    <EditorFields
      key={key}
      value={child}
      path={path + '.' + key}
      name={Array.isArray(value) ? 'Point ' + (Number(key) + 1) : key}
    />
  ));
  if (Array.isArray(value)) return <div className="field-list">{fields}</div>;
  const title = value.heading || value.title;
  if (path.includes('.') && typeof title === 'string' && !path.startsWith('services.')) {
    return (
      <details className="field-group">
        <summary>{title}</summary>
        <div className="field-grid">{fields}</div>
      </details>
    );
  }
  return (
    <div className="field-grid">
      {path.startsWith('services.') && <h2>{name}</h2>}
      {fields}
    </div>
  );
}

export function PageEditor({ page }: { page: PageKey }) {
  const { site, update } = useSite();
  const [draft, setDraft] = useState(() => structuredClone(site[page]));
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  function read(form: HTMLFormElement) {
    const data = new FormData(form);
    function collect(value: Fields, path: string): Fields {
      if (typeof value === 'string') return String(data.get(path)).trim();
      if (Array.isArray(value))
        return value.map((v, i) => collect(v, path + '.' + i));
      return Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, collect(v, path + '.' + k)]),
      );
    }
    return collect(draft as Fields, page);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = read(event.currentTarget);
    setSaving(true);
    try {
      await api('pages/' + page, 'PUT', value);
      update({ ...site, [page]: value });
      setMessage('Changes published.');
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setSaving(false);
    }
  }
  function changeServices(form: HTMLFormElement, index?: number) {
    const items = read(form) as typeof site.services;
    if (index === undefined) items.push({ title: '', description: '' });
    else items.splice(index, 1);
    setDraft(items);
    setMessage('Save to publish these changes.');
  }
  return (
    <form
      className="business-form editor"
      onSubmit={save}
      onChange={() => setMessage('Unsaved changes')}
      onInvalid={(event) => {
        if (!(event.target instanceof Element)) return;
        let group = event.target.closest('details');
        while (group) {
          group.open = true;
          group = group.parentElement?.closest('details') ?? null;
        }
      }}
    >
      {page === 'services' && Array.isArray(draft) ? (
        <>
          {draft.map((item, i) => (
            <div key={i + JSON.stringify(item)}>
              <EditorFields
                name={'Service ' + (i + 1)}
                path={page + '.' + i}
                value={item}
              />
              <button
                type="button"
                disabled={draft.length === 1}
                onClick={(event) =>
                  changeServices(event.currentTarget.form!, i)
                }
              >
                <Trash />
                Remove service
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={draft.length >= 30}
            onClick={(event) => changeServices(event.currentTarget.form!)}
          >
            <Plus />
            Add service
          </button>
        </>
      ) : (
        <EditorFields name={page} path={page} value={draft as Fields} />
      )}
      <div className="save">
        <button className="pill" disabled={saving}>
          <FloppyDisk />
          {saving ? 'Publishing…' : 'Publish changes'}
        </button>
        <span role="status">{message}</span>
      </div>
    </form>
  );
}
