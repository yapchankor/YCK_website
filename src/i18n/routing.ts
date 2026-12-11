import {defineRouting} from 'next-intl/routing';
import {createNavigation} from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en', 'ms', 'zh'],
  defaultLocale: 'en',
  // hreflang is emitted per page in the HTML (src/lib/seo.ts). The middleware's
  // HTTP Link header would contradict it (all locales on English-only pages,
  // request host instead of www), so it is disabled.
  alternateLinks: false
});

export const {Link, redirect, usePathname, useRouter, getPathname} = createNavigation(routing);
