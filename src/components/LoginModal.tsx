import { type FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { UserSession } from '../types/analysis.ts';

export function LocalProfileForm({ onLoginSuccess }: { onLoginSuccess: (profile: UserSession) => void }) {
  const [handle, setHandle] = useState('');
  const [error, setError] = useState('');

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = handle.trim().replace(/^@/, '');
    if (!/^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/i.test(username)) {
      setError('Enter a valid GitHub username.');
      return;
    }
    onLoginSuccess({
      username,
      name: username,
      avatarUrl: `https://github.com/${username}.png`,
      loggedInAt: new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={save} className="mt-4 space-y-3">
      <label className="block text-sm font-semibold">
        GitHub username
        <input
          className="mt-1 w-full rounded-lg border border-current bg-transparent p-2"
          value={handle}
          onChange={(event) => { setHandle(event.target.value); setError(''); }}
          required
          aria-invalid={Boolean(error)}
        />
      </label>
      {error && <p role="alert" className="text-sm">{error}</p>}
      <button type="submit" className="rounded-xl bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950">
        Use local profile
      </button>
    </form>
  );
}

interface Props {
  onClose: () => void;
  onLoginSuccess: (profile: UserSession) => void;
  isDark?: boolean;
}

export function LoginModal({ onClose, onLoginSuccess, isDark = true }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="local-profile-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className={`m-auto w-[min(92vw,28rem)] rounded-2xl p-5 shadow-xl backdrop:bg-black/70 ${isDark ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="local-profile-title" className="text-lg font-bold">Set up a local profile</h2>
        <button onClick={onClose} aria-label="Close local profile dialog" className="rounded p-1">
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-2 text-sm">This labels your browser session. It does not sign in to GitHub or verify your identity.</p>
      <LocalProfileForm onLoginSuccess={(profile) => { onLoginSuccess(profile); onClose(); }} />
    </dialog>
  );
}
