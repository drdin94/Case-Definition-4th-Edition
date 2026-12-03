import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';

// The guide has no server, so feedback goes out through the sender's own email app.
const FEEDBACK_EMAIL = 'm.izzuddin@moh.gov.my';

const field = 'focus-ring mt-1.5 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-base text-ink';

export default function About() {
  const [opened, setOpened] = useState(false);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `${f.get('message')}\n\nName: ${f.get('name')}\nEmail: ${f.get('email')}`;
    window.location.href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('Feedback: Case Definitions guide')}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <div className="space-y-10">
      <section className="pt-4">
        <h1 className="h-display text-4xl font-semibold sm:text-6xl">About</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-2">
          An interactive reading guide to the 4th edition case definitions. Tell us what is wrong, missing or hard to use.
        </p>
      </section>

      <section aria-labelledby="feedback" className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
        <h2 id="feedback" className="text-2xl font-semibold tracking-tight">Send feedback</h2>
        <form onSubmit={send} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Name
              <input name="name" required maxLength={100} autoComplete="name" className={field} />
            </label>
            <label className="block text-sm font-medium">
              Email
              <input name="email" type="email" required maxLength={150} autoComplete="email" className={field} />
            </label>
          </div>
          <label className="block text-sm font-medium">
            Your feedback
            {/* shortcut: long mailto links are cut off by some mail apps; use a form service if messages need to be longer */}
            <textarea name="message" required maxLength={1000} rows={6} className={field} />
          </label>
          <button type="submit" className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-fill px-6 text-sm font-medium text-white transition hover:brightness-90">
            <Send size={16} aria-hidden /> Send
          </button>
          <p className="text-sm text-ink-3">Send opens your email app with the message filled in. Do not include patient details.</p>
          <p role="status" className="text-sm text-ink-2">
            {opened && `Now press send in your email app. If nothing opened, email ${FEEDBACK_EMAIL} directly.`}
          </p>
        </form>
      </section>

      <section aria-labelledby="install" className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
        <h2 id="install" className="text-2xl font-semibold tracking-tight">Install it as an app</h2>
        <ul className="mt-4 space-y-3 leading-relaxed text-ink-2">
          <li><strong className="font-semibold text-ink">Android (Chrome):</strong> open the menu (three dots), then choose Install app or Add to Home screen.</li>
          <li><strong className="font-semibold text-ink">iPhone or iPad (Safari):</strong> tap Share, then Add to Home Screen.</li>
          <li><strong className="font-semibold text-ink">Computer (Chrome or Edge):</strong> click the install icon in the address bar.</li>
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-ink-3">After one visit with internet, the guide also opens without a connection. Open it online from time to time so that corrections reach your device.</p>
      </section>

      <section aria-label="Created by" className="flex flex-col items-center border-t border-line pt-10 text-center">
        <img src={`${import.meta.env.BASE_URL}drdin94-logo.svg`} alt="drdin94 logo" className="h-32 w-32 dark:invert" />
        <p className="mt-4 text-sm text-ink-3">Interactive document created by</p>
        <p className="mt-1 text-base leading-relaxed text-ink-2">
          <strong className="font-semibold text-ink">Dr. Muhammad Izzuddin bin Zulmat</strong>
          <br />Medical Officer
          <br />Seksyen Kawalan Penyakit Berjangkit &amp; Survelan
          <br />Pejabat Kesihatan Kawasan Kinabatangan
        </p>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-3">
          Enjoying this? ☕💙 Your support means a lot! If you'd like to buy me a coffee, you'll help keep this little project growing. 😉 Just kidding, hehe! 😜
        </p>
      </section>
    </div>
  );
}
