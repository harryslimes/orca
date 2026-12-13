/** Host API 1.11 handlers for reading the app version (OR-10). */
import {
  PLUGIN_HOST_API,
  PLUGIN_HOST_API_MINOR
} from '../../../../shared/plugins/workers/plugin-host-api'
import { PLUGIN_HOST_API_MAJOR } from '../../../../shared/plugins/workers/plugin-host-api-major'
import { pluginHostVersion } from '../../../../shared/plugins/installation/plugin-host-version'
import { bind } from './plugin-host-method-bind'

export const PLUGIN_APP_INFO_HANDLERS = {
  'app.info': bind(PLUGIN_HOST_API['app.info'], async (_params, ctx) => {
    const version = process.env.ORCA_APP_VERSION?.trim() || '0.0.0-dev'
    const surface: 'desktop' | 'server' = ctx.services.renderer ? 'desktop' : 'server'
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: Orca ships only on these three; the result schema rejects any other value at runtime.
    const platform = process.platform as 'darwin' | 'linux' | 'win32'
    return {
      version,
      hostVersion: pluginHostVersion(version),
      hostApi: { major: PLUGIN_HOST_API_MAJOR, minor: PLUGIN_HOST_API_MINOR },
      platform,
      surface
    }
  })
}
