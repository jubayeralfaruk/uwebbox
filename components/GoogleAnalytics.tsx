'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Script from 'next/script';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export default function GoogleAnalytics({
  measurementId,
}: {
  measurementId?: string;
}) {
  const resolvedId = (
    measurementId ||
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
    ''
  ).trim();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() || '';

  useEffect(() => {
    if (!resolvedId || typeof window.gtag !== 'function') return;
    const url = search ? `${pathname}?${search}` : pathname;
    window.gtag('config', resolvedId, { page_path: url });
  }, [pathname, search, resolvedId]);

  if (!resolvedId || !/^G-[A-Z0-9]{4,20}$/i.test(resolvedId)) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${resolvedId}`}
        strategy="afterInteractive"
      />
      <Script
        id="uwebbox-ga4"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${resolvedId}',{page_path:window.location.pathname});`,
        }}
      />
    </>
  );
}
