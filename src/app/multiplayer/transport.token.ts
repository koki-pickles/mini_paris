import { InjectionToken } from '@angular/core';
import { environment } from '../../environments/environment';
import { RealtimeTransport } from './protocol';
import { LocalTransport, SupabaseTransport } from './transports';

/** Creates the realtime transport: Supabase when the keys are in .env, local otherwise. */
export const REALTIME_TRANSPORT = new InjectionToken<() => Promise<RealtimeTransport>>('REALTIME_TRANSPORT', {
  providedIn: 'root',
  factory: () => async () => {
    if (environment.supabaseUrl && environment.supabaseAnonKey) {
      const { createClient } = await import('@supabase/supabase-js');
      return new SupabaseTransport(createClient(environment.supabaseUrl, environment.supabaseAnonKey));
    }
    return new LocalTransport();
  },
});
