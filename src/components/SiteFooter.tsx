import { siteUrl } from '@/lib/site';

import { ZevMark } from './ZevMark';

/*
 * Where "Powered by ZevPOS" leads, tagged so ZevPOS can tell which store
 * sent the visit. The referrer is kept for the same reason.
 */
function poweredByHref(): string {
  const url = new URL('https://www.zevpos.com/');
  url.searchParams.set('utm_source', 'storefront');
  url.searchParams.set('utm_medium', 'powered_by');
  url.searchParams.set('utm_campaign', siteUrl().hostname);
  return url.toString();
}

export function SiteFooter({ businessName }: { businessName: string }) {
  return (
    <footer className="mt-16 border-t border-rule">
      <div className="page flex flex-col gap-2 py-8 pb-[calc(2rem+var(--safe-bottom))] text-[13px] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {businessName}
        </p>
        {/* Keep it, change it or take it out: it's your site. */}
        <a href={poweredByHref()} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-ink-2">
          Powered by
          <ZevMark size={11} className="ml-0.5 text-[#7B2BBE] dark:text-[#E2A9FF]" />
          <span className="text-ink-2">
            <span className="font-bold">Zev</span>POS
          </span>
        </a>
      </div>
    </footer>
  );
}
