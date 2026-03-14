import createIntlMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';
import {updateSession} from './lib/supabase/middleware';
import {type NextRequest} from 'next/server';

const intlMiddleware = createIntlMiddleware(routing);

export async function middleware(request: NextRequest) {
  // Run Supabase session refresh first
  const supabaseResponse = await updateSession(request);

  // Run next-intl middleware for locale routing
  const intlResponse = intlMiddleware(request);

  // Merge Supabase cookies into the intl response
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    intlResponse.cookies.set(cookie.name, cookie.value);
  });

  return intlResponse;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
