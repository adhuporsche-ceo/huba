import { Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { NewsletterIssue } from '../types/editorial';
import { subscribeNewsletter, unsubscribeNewsletter } from '../services/api';

interface NewsletterSectionProps {
  issues: NewsletterIssue[];
  subscriberCount: number;
  onSubscriberCountChange: (nextCount: number) => void;
}

export function NewsletterSection({
  issues,
  subscriberCount,
  onSubscriberCountChange,
}: NewsletterSectionProps) {
  const [mode, setMode] = useState<'subscribe' | 'unsubscribe'>('subscribe');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [frequency, setFrequency] = useState<'Weekly Digest' | 'Instant Updates'>('Weekly Digest');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const latestIssue = issues[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    setSubmitting(true);
    try {
      if (mode === 'subscribe') {
        const res = await subscribeNewsletter({ email, name, frequency });
        onSubscriberCountChange(res.subscriberCount);
        setStatusMessage(`Subscribed to ${frequency}. Thank you for joining The Inkline digest.`);
        setEmail('');
        setName('');
      } else {
        const res = await unsubscribeNewsletter(email);
        onSubscriberCountChange(res.subscriberCount);
        setStatusMessage('You have been unsubscribed from departmental digest notifications.');
        setEmail('');
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to update subscription.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-title"
      className="mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#666666]">
            Editorial Dispatch · {subscriberCount} Subscribers
          </p>
          <h2
            id="newsletter-title"
            className="mt-2 font-serif text-3xl font-normal text-[#171717]"
          >
            Subscribe to The Inkline Weekly Digest
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#525252]">
            Receive curated CSE engineering essays, workshop summaries, and hackathon announcements
            straight from our departmental editorial desk.
          </p>

          {latestIssue && (
            <div className="mt-6 border border-[#E8E5DF] bg-[#FBF9F5] p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                Latest Dispatch ·{' '}
                {new Date(latestIssue.publishedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              <h3 className="mt-1.5 font-serif text-lg font-normal text-[#171717]">
                {latestIssue.subject}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#525252]">{latestIssue.summary}</p>
              {latestIssue.highlights.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-[#262626]">
                  {latestIssue.highlights.map((hl, i) => (
                    <li key={i}>{hl}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="border border-[#E8E5DF] bg-[#F7F4EE]/75 p-5 sm:p-7 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#E8E5DF] pb-3">
            <span className="inline-flex items-center gap-2 font-serif text-xl text-[#171717]">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{mode === 'subscribe' ? 'Join the Mailing List' : 'Manage Preferences'}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setMode((prev) => (prev === 'subscribe' ? 'unsubscribe' : 'subscribe'));
                setStatusMessage('');
              }}
              className="text-xs underline underline-offset-4 text-[#525252] hover:text-[#171717]"
            >
              {mode === 'subscribe' ? 'Unsubscribe instead' : 'Back to subscribe'}
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {mode === 'subscribe' && (
              <div>
                <label
                  htmlFor="nl-name"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                >
                  Your Name
                </label>
                <input
                  id="nl-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Student or faculty name"
                  className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="nl-email"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Email Address
              </label>
              <input
                id="nl-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@kct.ac.in"
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717]"
              />
            </div>

            {mode === 'subscribe' && (
              <div>
                <label
                  htmlFor="nl-frequency"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
                >
                  Digest Frequency
                </label>
                <select
                  id="nl-frequency"
                  value={frequency}
                  onChange={(e) =>
                    setFrequency(
                      e.target.value === 'Instant Updates' ? 'Instant Updates' : 'Weekly Digest',
                    )
                  }
                  className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2 text-sm text-[#171717]"
                >
                  <option value="Weekly Digest">Weekly Digest</option>
                  <option value="Instant Updates">Instant Updates</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] w-full border border-[#171717] bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] hover:bg-transparent hover:text-[#171717] disabled:opacity-50"
            >
              {submitting
                ? 'Updating...'
                : mode === 'subscribe'
                  ? 'Subscribe to Digest'
                  : 'Unsubscribe'}
            </button>

            {statusMessage && (
              <p role="status" className="text-xs text-[#4D5E3C]">
                {statusMessage}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
