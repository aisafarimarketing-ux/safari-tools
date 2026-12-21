import { useState } from 'react';
import { Icon } from '@iconify/react';
import JSZip from 'jszip';
import { FileDrop, save } from '../ui';

type Entry = { name: string; get: () => Promise<Blob> };
// ponytail: the whole zip is read into memory. Fine for office attachments; a multi-GB archive needs a streaming reader.
const MAX_SHOWN = 500;

export default function UnzipFile() {
  const [zipName, setZipName] = useState('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState('');

  const open = async (f: File) => {
    setError('');
    setEntries([]);
    setZipName(f.name);
    try {
      const zip = await JSZip.loadAsync(f);
      setEntries(
        Object.values(zip.files)
          .filter((e) => !e.dir)
          .map((e) => ({ name: e.name, get: () => e.async('blob') }))
      );
    } catch {
      setError(
        'This file could not be opened as a zip. Files ending in .rar or .7z are a different format.'
      );
    }
  };

  return (
    <div className="desk">
      <FileDrop
        accept={['.zip', 'application/zip', 'application/x-zip-compressed']}
        label="Choose a zip"
        onFiles={(f) => open(f[0])}
      />
      {error && <p className="desk-error">{error}</p>}
      {entries.length > 0 && (
        <div className="desk-out">
          <h2>
            {entries.length} {entries.length === 1 ? 'file' : 'files'} in{' '}
            {zipName}
          </h2>
          <ul className="desk-list">
            {entries.slice(0, MAX_SHOWN).map((e) => (
              <li key={e.name}>
                <span className="grow">{e.name}</span>
                <button
                  className="tactile desk-mini"
                  onClick={async () =>
                    save(await e.get(), e.name.split('/').pop() || 'file')
                  }
                >
                  <Icon icon="tabler:download" width={18} /> Save
                </button>
              </li>
            ))}
          </ul>
          {entries.length > MAX_SHOWN && (
            <p className="desk-note">Showing the first {MAX_SHOWN} files.</p>
          )}
        </div>
      )}
    </div>
  );
}
