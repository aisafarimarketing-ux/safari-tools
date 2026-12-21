import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { save, size } from '../ui';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Records with the browser's own recorder. The sound never leaves the device.
export default function VoiceNote() {
  const rec = useRef<MediaRecorder | null>(null);
  const [state, setState] = useState<'idle' | 'recording' | 'done'>('idle');
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (state !== 'recording') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);
  useEffect(() => () => rec.current?.stream.getTracks().forEach((t) => t.stop()), []);

  const start = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setError('This browser cannot record sound. Try Chrome, Edge, Firefox or Safari.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' });
        if (clip) URL.revokeObjectURL(clip.url);
        setClip({ blob, url: URL.createObjectURL(blob) });
        setState('done');
      };
      rec.current = r;
      setSeconds(0);
      r.start();
      setState('recording');
    } catch {
      setError('The microphone is blocked. Allow it in the address bar, then press record again.');
    }
  };

  const ext = clip?.blob.type.includes('mp4') ? 'm4a' : clip?.blob.type.includes('ogg') ? 'ogg' : 'webm';

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-actions">
          {state === 'recording' ? (
            <button className="press btn btn-ink" onClick={() => rec.current?.stop()}>
              <Icon icon="tabler:player-stop" width={20} /> Stop
            </button>
          ) : (
            <button className="press btn btn-yellow" onClick={start}>
              <Icon icon="tabler:microphone" width={20} /> {state === 'done' ? 'Record again' : 'Record'}
            </button>
          )}
          <span className="desk-big" aria-live="off">
            {clock(seconds)}
          </span>
        </div>
        {error && <p className="desk-error">{error}</p>}
        <p className="desk-note">Say the call notes, the guest’s wishes or a reminder. The recording stays on this device until you download it.</p>
      </div>
      <div className="desk-out">
        <h2>Your recording</h2>
        {clip ? (
          <>
            <audio controls src={clip.url} style={{ width: '100%' }} />
            <div className="desk-actions">
              <button className="press btn btn-ink" onClick={() => save(clip.blob, `voice-note-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.${ext}`)}>
                <Icon icon="tabler:download" width={20} /> Download ({size(clip.blob.size)})
              </button>
            </div>
          </>
        ) : (
          <p className="desk-note">{state === 'recording' ? 'Recording. Press stop when you are done.' : 'Press record. It appears here when you stop.'}</p>
        )}
      </div>
    </div>
  );
}
