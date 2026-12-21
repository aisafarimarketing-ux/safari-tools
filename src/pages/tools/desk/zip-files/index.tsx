import { useState } from 'react';
import { Icon } from '@iconify/react';
import JSZip from 'jszip';
import { Field, FileDrop, save, size } from '../ui';

export default function ZipFiles() {
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState('files');
  const [busy, setBusy] = useState(false);

  const make = async () => {
    setBusy(true);
    try {
      const zip = new JSZip();
      const seen = new Map<string, number>();
      for (const f of files) {
        // Two files with the same name both stay: the second becomes "name (2).ext".
        const n = (seen.get(f.name) ?? 0) + 1;
        seen.set(f.name, n);
        zip.file(
          n === 1 ? f.name : f.name.replace(/(\.[^.]*)?$/, ` (${n})$1`),
          f
        );
      }
      save(
        await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }),
        `${name.trim() || 'files'}.zip`
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="desk">
      <FileDrop
        accept={['*']}
        multiple
        label="Choose files"
        onFiles={(f) => setFiles((old) => [...old, ...f])}
      />
      {files.length > 0 && (
        <div className="desk-out">
          <h2>
            {files.length} {files.length === 1 ? 'file' : 'files'},{' '}
            {size(files.reduce((s, f) => s + f.size, 0))}
          </h2>
          <ul className="desk-list">
            {files.map((f, i) => (
              <li key={i}>
                <span className="grow">{f.name}</span>
                <span className="meta">{size(f.size)}</span>
                <button
                  className="desk-x"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => setFiles(files.filter((_, n) => n !== i))}
                >
                  <Icon icon="tabler:x" width={20} />
                </button>
              </li>
            ))}
          </ul>
          <div className="desk-form">
            <Field label="Name of the zip">
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          <div className="desk-actions">
            <button
              className="press btn btn-ink"
              disabled={busy}
              onClick={make}
            >
              <Icon icon="tabler:download" width={20} />{' '}
              {busy ? 'Zipping' : 'Download zip'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
