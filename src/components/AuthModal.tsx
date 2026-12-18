import { ShieldCheck, UserPlus, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { AuthUser, StudentProfile } from '../types/editorial';
import {
  claimFacultyPasscode,
  loginFaculty,
  loginStudent,
  registerStudent,
} from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  facultyConfigured: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser, newProfile?: StudentProfile) => void;
  onFacultyConfiguredChange: (configured: boolean) => void;
}

type AuthTab = 'student-login' | 'student-register' | 'faculty-login';

const ACADEMIC_YEARS = ['I Year CSE', 'II Year CSE', 'III Year CSE', 'IV Year CSE'];

export function AuthModal({
  isOpen,
  facultyConfigured,
  onClose,
  onAuthenticated,
  onFacultyConfiguredChange,
}: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('student-login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRoll, setRegRoll] = useState('');
  const [regYear, setRegYear] = useState('II Year CSE');
  const [regPassword, setRegPassword] = useState('');

  const [facultyName, setFacultyName] = useState('Dr. S. Meenakshi (CSE)');
  const [facultyPasscode, setFacultyPasscode] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleStudentLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);
    try {
      const res = await loginStudent({ identifier, password });
      setPassword('');
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStudentRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);
    try {
      const res = await registerStudent({
        name: regName,
        email: regEmail,
        rollNo: regRoll,
        academicYear: regYear,
        password: regPassword,
      });
      setRegPassword('');
      onAuthenticated(res.user, res.profile);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFacultySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);
    try {
      if (!facultyConfigured) {
        const res = await claimFacultyPasscode({
          name: facultyName,
          passcode: facultyPasscode,
        });
        setFacultyPasscode('');
        onFacultyConfiguredChange(true);
        onAuthenticated(res.user);
        onClose();
      } else {
        const res = await loginFaculty({
          name: facultyName,
          passcode: facultyPasscode,
        });
        setFacultyPasscode('');
        onAuthenticated(res.user);
        onClose();
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Faculty verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#171717]/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="w-full max-w-lg border border-[#E8E5DF] bg-[#FFFEFA] p-6 text-[#171717] shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E8E5DF] pb-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
              KCT CSE Editorial Desk
            </p>
            <h2 id="auth-modal-title" className="mt-1 font-serif text-2xl font-normal text-[#171717]">
              Community Access
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E5DF] text-[#171717] transition-colors hover:border-[#171717]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Role & Mode Switcher */}
        <div
          role="tablist"
          aria-label="Account access options"
          className="mt-5 grid grid-cols-3 border border-[#E8E5DF] bg-[#F7F4EE]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'student-login'}
            onClick={() => {
              setTab('student-login');
              setErrorMessage('');
            }}
            className={`min-h-[42px] px-2 text-xs font-medium transition-colors ${
              tab === 'student-login'
                ? 'bg-[#171717] text-[#FFFEFA]'
                : 'text-[#525252] hover:text-[#171717]'
            }`}
          >
            Student Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'student-register'}
            onClick={() => {
              setTab('student-register');
              setErrorMessage('');
            }}
            className={`min-h-[42px] border-x border-[#E8E5DF] px-2 text-xs font-medium transition-colors ${
              tab === 'student-register'
                ? 'bg-[#171717] text-[#FFFEFA]'
                : 'text-[#525252] hover:text-[#171717]'
            }`}
          >
            Register
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'faculty-login'}
            onClick={() => {
              setTab('faculty-login');
              setErrorMessage('');
            }}
            className={`min-h-[42px] px-2 text-xs font-medium transition-colors ${
              tab === 'faculty-login'
                ? 'bg-[#171717] text-[#FFFEFA]'
                : 'text-[#525252] hover:text-[#171717]'
            }`}
          >
            Faculty Admin
          </button>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 border border-[#991B1B]/40 bg-[#FBF9F5] px-3 py-2.5 text-xs text-[#991B1B]"
          >
            {errorMessage}
          </p>
        )}

        {tab === 'student-login' && (
          <form onSubmit={handleStudentLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="auth-identifier"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Roll Number or Email
              </label>
              <input
                id="auth-identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. 23CS104 or email@kct.ac.in"
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center border border-[#171717] bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] transition-colors hover:bg-transparent hover:text-[#171717] disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign In as Student'}
            </button>
          </form>
        )}

        {tab === 'student-register' && (
          <form onSubmit={handleStudentRegister} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Priya R."
                  className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-roll"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                >
                  Roll Number
                </label>
                <input
                  id="reg-roll"
                  type="text"
                  required
                  value={regRoll}
                  onChange={(e) => setRegRoll(e.target.value)}
                  placeholder="24CS102"
                  className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                >
                  Institutional Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="student@kct.ac.in"
                  className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-year"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                >
                  Academic Year
                </label>
                <select
                  id="reg-year"
                  value={regYear}
                  onChange={(e) => setRegYear(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                >
                  {ACADEMIC_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Create Password (min. 8 characters)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#171717] bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] transition-colors hover:bg-transparent hover:text-[#171717] disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Creating Account...' : 'Create Student Account'}</span>
            </button>
          </form>
        )}

        {tab === 'faculty-login' && (
          <form onSubmit={handleFacultySubmit} className="mt-5 space-y-4">
            <div className="border border-[#E8E5DF] bg-[#FBF9F5] p-3.5 text-xs leading-relaxed text-[#525252]">
              {!facultyConfigured ? (
                <span>
                  First-run faculty setup: claim the departmental editorial passcode (minimum 8
                  characters) to unlock blog moderation, verification queues, and audit logs.
                </span>
              ) : (
                <span>
                  Verify departmental faculty passcode to access blog approvals, analytics, and
                  content moderation tools.
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="faculty-name"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Faculty Moderator Name
              </label>
              <input
                id="faculty-name"
                type="text"
                required
                value={facultyName}
                onChange={(e) => setFacultyName(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="faculty-passcode"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                {!facultyConfigured ? 'Set Faculty Editorial Passcode' : 'Faculty Editorial Passcode'}
              </label>
              <input
                id="faculty-passcode"
                type="password"
                required
                minLength={6}
                value={facultyPasscode}
                onChange={(e) => setFacultyPasscode(e.target.value)}
                placeholder={!facultyConfigured ? 'Create min. 8-character passcode' : 'Enter faculty passcode'}
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#171717] bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] transition-colors hover:bg-transparent hover:text-[#171717] disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? 'Verifying...'
                  : !facultyConfigured
                    ? 'Claim Faculty Access'
                    : 'Sign In to Faculty Console'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
