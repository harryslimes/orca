/** Host API 1.11 methods for listing and opening settings pages (OR-5). */
import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { spec, WORKER_ONLY } from './plugin-host-method-spec'

export const PLUGIN_SETTINGS_PAGE_ID_MAX = 128
export const PLUGIN_SETTINGS_PAGE_TITLE_MAX = 200
export const PLUGIN_SETTINGS_PAGE_KEYWORDS_MAX = 20

const settingsPageId = () => z.string().min(1).max(PLUGIN_SETTINGS_PAGE_ID_MAX)

const settingsPagesParams = lazyZodSchema(() => z.strictObject({}).optional())
export const settingsPagesResult = lazyZodSchema(() =>
  z.object({
    pages: z
      .array(
        z.object({
          /** A Settings navigation target, or `plugin:<pluginKey>` for a plugin's own section. */
          id: settingsPageId(),
          /** What Settings' sidebar shows for the page. */
          title: z.string().min(1).max(PLUGIN_SETTINGS_PAGE_TITLE_MAX),
          /** The sidebar group the page sits in; null when it has none. */
          group: z.string().max(PLUGIN_SETTINGS_PAGE_TITLE_MAX).nullable(),
          /** The page's search keywords, at most 20. */
          keywords: z
            .array(z.string().max(PLUGIN_SETTINGS_PAGE_TITLE_MAX))
            .max(PLUGIN_SETTINGS_PAGE_KEYWORDS_MAX)
        })
      )
      .max(500)
  })
)

const settingsOpenParams = lazyZodSchema(() =>
  z
    .strictObject({
      /** A page `settings.pages` lists; default: Settings' default page. */
      page: settingsPageId().optional()
    })
    .optional()
)
export const settingsOpenResult = lazyZodSchema(() =>
  z.object({ opened: z.literal(true), page: settingsPageId() })
)

export const PLUGIN_SETTINGS_PAGES_API = {
  'settings.pages': spec({
    summary:
      "Settings' pages as its sidebar shows them, with the plugin's own section for each plugin that has settings: id, title, group and search keywords. Pages hidden in this profile are left out.",
    since: 11,
    scope: 'desktop',
    capability: null,
    mutation: false,
    surfaces: WORKER_ONLY,
    params: settingsPagesParams,
    result: settingsPagesResult
  }),
  'settings.open': spec({
    summary:
      "Opens Orca's Settings on a page `settings.pages` lists, or on its default page; the page must exist. Desktop app only.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: settingsOpenParams,
    result: settingsOpenResult
  })
}
