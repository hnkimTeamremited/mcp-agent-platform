// Shared utility to authenticate API requests and get user info

import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {getUserRepository} from './db/repositories';
import type {User} from './db/types';

export interface AuthenticatedUser {
  id: string;
  email: string;
  dbUser: User;
}

/**
 * Authenticate the current request and return user info.
 * Throws if not authenticated.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser> {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const {data: {user}, error} = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error('Unauthorized');
  }

  const userRepo = getUserRepository();
  const dbUser = await userRepo.getUserById(user.id);

  if (!dbUser) {
    throw new Error('User not found in database');
  }

  return {
    id: user.id,
    email: user.email ?? '',
    dbUser,
  };
}
