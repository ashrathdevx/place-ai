import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronRight, Code2, FileText, User, X } from 'lucide-react';

const profileKey = 'place-ai-vision-v1';
const compilerKey = 'place-ai:default-language';
const choices = { auto: 'Auto', cpp: 'C++20', c: 'C17', python: 'Python 3' } as const;
type Choice = keyof typeof choices;
type View = 'main' | 'compiler' | 'privacy';
type Profile = { name: string; subtitle: string; photo: string; initials: string };

export function readCompilerPreference(): Choice {
  try {
    const value = localStorage.getItem(compilerKey);
    if (value && Object.prototype.hasOwnProperty.call(choices, value)) return value as Choice;
  } catch {}
  return 'auto';
}

function readProfile(): Profile {
  let value: Record<string, unknown> = {};
  try { value = JSON.parse(localStorage.getItem(profileKey) ?? '{}')?.profile ?? {}; } catch {}
  const get = (key: string) => typeof value[key] === 'string' ? (value[key] as string).trim() : '';
  const name = get('name');
  const handle = get('username');
  const email = get('email');
  const photo = get('photo');
  return {
    name: name || 'Your profile',
    subtitle: handle ? '@' + handle : email || 'Local profile',
    photo: photo.length <= 180000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo) ? photo : '',
    initials: name.split(/\s+/).slice(0,2).map(w => Array.from(w)[0] ?? '').join('').toUpperCase(),
  };
}

function Portrait({ profile }: { profile: Profile }) {
  return <span className="profile-menu-portrait" aria-hidden="true">
    {profile.photo ? <img src={profile.photo} alt="" /> : profile.initials || <User size={18} />}
  </span>;
}

export function ProfileDropdown() {
  const id = useId();
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const focusFirst = useRef(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>('main');
  const [profile, setProfile] = useState(readProfile);
  const [language, setLanguage] = useState(readCompilerPreference);
  const [notice, setNotice] = useState('');

  function close(restore = false) {
    setOpen(false);
    setView('main');
    if (restore) trigger.current?.focus();
  }

  function openMenu(keyboard = false) {
    focusFirst.current = keyboard;
    setProfile(readProfile());
    setLanguage(readCompilerPreference());
    setNotice('');
    setView('main');
    setOpen(true);
  }

  function go(next: View) {
    focusFirst.current = true;
    setNotice('');
    setView(next);
  }

  useEffect(() => {
    const refresh = () => { setProfile(readProfile()); setLanguage(readCompilerPreference()); };
    window.addEventListener('storage', refresh);
    window.addEventListener('place-profile', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('place-profile', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    if (focusFirst.current) {
      panel.current?.querySelector<HTMLElement>('[data-view-start]')?.focus();
      focusFirst.current = false;
    }
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !host.current?.contains(event.target)) close();
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [open, view]);


  return <div className="profile-menu" ref={host}
    onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }}
    onKeyDown={e => {
      if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    }}>
    <button ref={trigger} className="profile-menu-trigger" type="button" aria-label="Profile options"
      aria-expanded={open} aria-controls={id} onClick={() => open ? close() : openMenu()}
      onKeyDown={e => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); openMenu(true); } }}>
      <Portrait profile={profile} />
    </button>
    <div className="profile-menu-panel" id={id} ref={panel} role="group" aria-label="Profile options" hidden={!open}>
      {view === 'main' ? <>
        <div className="profile-menu-identity">
          <Portrait profile={profile} />
          <div className="profile-menu-id"><strong>{profile.name}</strong><span>{profile.subtitle}</span></div>
          <span className="profile-menu-badge">LOCAL</span>
        </div>
        <ul className="profile-menu-list">
          <li><a data-view-start href="/profile" onClick={() => close()}><User />My profile<ArrowUpRight className="profile-menu-arrow" /></a></li>
          <li><button type="button" onClick={() => go('compiler')}><Code2 />Compiler language<span className="profile-menu-badge">{choices[language]}</span><ChevronRight className="profile-menu-arrow" /></button></li>
          <li><button type="button" onClick={() => go('privacy')}><FileText />Privacy &amp; usage<ChevronRight className="profile-menu-arrow" /></button></li>
        </ul>
        <button className="profile-menu-close" type="button" onClick={() => close(true)}><X size={15} />Close menu</button>
      </> : <div className="profile-menu-detail">
        <button className="profile-menu-back" type="button" data-view-start onClick={() => go('main')}><ArrowLeft size={16} />Back to profile menu</button>
        <h2>{view === 'compiler' ? 'Compiler language' : 'Privacy & usage'}</h2>
        {view === 'compiler' && <>
          <p>Choose the default for newly opened challenges. You can still switch languages in the editor.</p>
          <label>Default language<select value={language} onChange={event => {
            const next = event.target.value as Choice;
            try { localStorage.setItem(compilerKey, next); setLanguage(next); setNotice('Preference saved.'); }
            catch { setNotice('This browser did not save the preference.'); }
          }}>
            {Object.entries(choices).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <p role="status">{notice}</p>
        </>}
        {view === 'privacy' && <>
          <p>Your editable profile and preferences are stored in this browser. The Arena sends submitted code to the local Node server for judging.</p>
          <p>Use My profile to view your learning progress and edit your local preferences. This workspace has no account sign-in or sign-out.</p>
          <a href="/profile/edit" onClick={() => close()}>Manage profile settings</a>
        </>}
      </div>}
    </div>
  </div>;
}
