import type { ZevposProblem } from '@/lib/zevpos';

/*
 * Shown to whoever is setting the site up: when there's no key yet, and in
 * development whenever ZevPOS can't be read. Visitors to a live site that's
 * set up never see it.
 */

const STEPS = [
  {
    title: 'Turn on the headless API',
    body: 'In the ZevPOS dashboard, open Integrations and enable Headless.',
  },
  {
    title: 'Make a key for this site',
    body: 'Under Developers, make a secret key with Menu read only. Choose the branches the site should show, or all of them.',
  },
  {
    title: 'Give the site its key',
    body: 'Put it in .env.local while you work, and in your host’s environment variables when you deploy.',
  },
];

const HEADLINE: Record<ZevposProblem['kind'], { title: string; body: string }> = {
  not_set_up: {
    title: 'Connect your ZevPOS business',
    body: 'This site shows your menu, prices, hours and what’s sold out, straight from your tills. It needs a key to read them.',
  },
  key_refused: {
    title: 'ZevPOS didn’t accept the key',
    body: 'The key may have been revoked, made in test mode for another business, or be missing Menu read.',
  },
  unreachable: {
    title: 'Can’t reach ZevPOS',
    body: 'Check your connection, then reload. If you set ZEVPOS_API_URL, check it too.',
  },
  api: {
    title: 'ZevPOS couldn’t answer',
    body: 'Reload in a moment. If it keeps happening, the message below says why.',
  },
};

export function SetupGuide({ problem }: { problem: ZevposProblem }) {
  const head = HEADLINE[problem.kind];
  return (
    <main className="page flex min-h-dvh flex-col justify-center py-16">
      <div className="mx-auto w-full max-w-xl">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-3">Storefront setup</p>
        <h1 className="mt-3 font-display text-[34px] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[42px]">
          {head.title}
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-ink-2">{head.body}</p>

        {problem.kind !== 'not_set_up' && (
          <p className="mt-5 rounded-2xl border border-rule bg-card px-4 py-3 text-[14px] text-ink-2">
            <span className="font-medium text-ink">ZevPOS said: </span>
            {problem.message}
          </p>
        )}

        {(problem.kind === 'not_set_up' || problem.kind === 'key_refused') && (
          <ol className="mt-10 space-y-6">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="tabular grid size-8 shrink-0 place-items-center rounded-full border border-rule bg-card text-[14px] font-semibold text-ink">
                  {i + 1}
                </span>
                <div className="pt-1">
                  <h2 className="text-[16px] font-semibold text-ink">{step.title}</h2>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        )}

        <pre className="mt-8 overflow-x-auto rounded-2xl bg-ink p-5 text-[13px] leading-relaxed text-paper">
          <code>
            <span className="opacity-60"># .env.local</span>
            {'\n'}ZEVPOS_API_KEY=zsk_live_…
            {'\n'}ZEVPOS_WEBHOOK_SECRET=whsec_…{'  '}
            <span className="opacity-60"># optional, for instant updates</span>
          </code>
        </pre>
        <p className="mt-4 text-[14px] text-ink-3">
          Then restart the site. The README covers deploying and instant updates.
        </p>
      </div>
    </main>
  );
}
