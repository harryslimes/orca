/** Host API 1.11 methods for reading the app version (OR-10). */
import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { spec } from './plugin-host-method-spec'

const appInfoParams = lazyZodSchema(() => z.strictObject({}).optional())
const appInfoResult = lazyZodSchema(() =>
  z.object({
    /** The Orca app version, e.g. `1.4.310`; `0.0.0-dev` in a dev build without one. */
    version: z.string().max(128),
    /** The version plugins are gated against (`engines.orca`). */
    hostVersion: z.string().max(128),
    hostApi: z.object({
      major: z.number().int().nonnegative(),
      minor: z.number().int().nonnegative()
    }),
    platform: z.enum(['darwin', 'linux', 'win32']),
    surface: z.enum(['desktop', 'server'])
  })
)

export const PLUGIN_APP_INFO_API = {
  'app.info': spec({
    summary:
      'The Orca app version, the version plugins are gated against, the host API major and minor this Orca implements, the platform, and whether this is the desktop app or a headless server.',
    since: 11,
    scope: 'plugin-private',
    capability: null,
    mutation: false,
    surfaces: ['worker', 'panel'],
    params: appInfoParams,
    result: appInfoResult
  })
}
