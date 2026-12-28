import { FormEvent, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PasswordInput } from '../components/PasswordInput';
import { signIn } from '../data/accountStore';
import { BrandLogo } from '../components/landing/BrandMark';
import './login.css';

const ROLES = [
  { value: 'CASHIER', label: 'Cashier' },
  { value: 'ADMIN', label: 'Administrator' },
] as const;

interface LoginPageProps {
  onClose: () => void;
  isModal?: boolean;
}

export function LoginPage({ onClose, isModal = false }: LoginPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState<'ADMIN' | 'CASHIER'>('CASHIER');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const destination =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ??
    '/cashier/dashboard';

  useEffect(() => {
    if (!isModal) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    usernameRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [isModal, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    const result = await signIn(
      String(form.get('username') ?? ''),
      String(form.get('password') ?? ''),
      role,
    );
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    const target =
      role === 'ADMIN'
        ? destination === '/cashier/dashboard'
          ? '/admin/dashboard'
          : destination
        : destination.startsWith('/admin')
          ? '/cashier/dashboard'
          : destination;
    navigate(target, { replace: true });
  }

  return (
    <div
      className="jb-login"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="login-title"
        aria-modal="true"
        className="jb-login__card"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <header>
          <p className="jb-brand" role="img" aria-label="JB STORE">
            <BrandLogo />
          </p>
          <button
            className="jb-login__close"
            type="button"
            onClick={onClose}
            aria-label="Close log in"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 3 10 10M13 3 3 13" />
            </svg>
          </button>
        </header>
        <h1 id="login-title">Log in</h1>
        <p>Use the username and password provided by the store owner.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            ref={usernameRef}
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-error' : undefined}
            onChange={() => setError('')}
          />
          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-error' : undefined}
            onChange={() => setError('')}
          />
          <fieldset>
            <legend>Role</legend>
            <div className="jb-login__roles">
              {ROLES.map(({ value, label }) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="role"
                    value={value}
                    checked={role === value}
                    onChange={() => {
                      setRole(value);
                      setError('');
                    }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {error && (
            <p className="jb-login__error" id="login-error" role="alert">
              {error}
            </p>
          )}
          <button className="jb-login__submit" type="submit" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <p className="jb-login__note">Forgot your password? Ask the store owner to reset it.</p>
      </section>
    </div>
  );
}
