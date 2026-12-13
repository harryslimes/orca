import { isMacUserAgent, isWindowsUserAgent } from '@/app-shell/platform/user-agent-platform'
import { isWebClientLocation } from '@/app-shell/platform/web-client-location'
import { translate } from '@/i18n/i18n'
import { buildSettingsNavigationMetadata } from '@/components/settings/navigation/build-settings-navigation-metadata'
import { SETTINGS_NAV_GROUPS } from '@/components/settings/navigation/settings-navigation-foundations'
import {
  SETTINGS_NAV_TARGETS,
  type SettingsNavSection
} from '@/components/settings/navigation/settings-navigation-types'
import { getOptInOnlyExperimentVisibility } from '@/components/settings/advanced/experimental-search'
import { isPluginEnabled } from '@/components/plugins/presentation/plugin-status-presentation'
import { readBotsEnabled } from '@/lib/bot-catalog'
import { useAppStore } from '@/store/index'
import { getProjectHostSetupProjectionFromState } from '@/store/projects/project-host-setup-selector'
import { requestPluginPage } from '@/store/plugins/navigation/plugin-preview-request'
import { isFloatingWorkspaceInSettings } from '../../../../../../shared/settings/floating-workspace-cohort'
import { isWorkspaceBoardAvailable } from '../../../../../../shared/settings/workspace-board-availability'
import { getProjectGroupingSettings } from '../../../../../../shared/project/grouping/project-grouping-settings'
import { isOrcaAccountSelfDeleteAvailable } from '../../../../../../shared/orca-profiles/account-deletion'
import { MCP_SERVERS_RUNTIME_CAPABILITY } from '../../../../../../shared/mcp-servers/mcp-servers'
import { readLocalRuntimeCapabilitiesOrUnknown } from '../../../../runtime/hosts/capabilities/local-runtime-capabilities'
import type { PluginJsonValue } from '../../../../../../shared/plugins/workers/plugin-host-api-storage-schemas'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const PLUGIN_PAGE_PREFIX = 'plugin:'
const KEYWORDS_MAX = 20

type SettingsPage = { id: string; title: string; group: string | null; keywords: string[] }

function groupTitle(groupId: string): string | null {
  const group = SETTINGS_NAV_GROUPS.find((candidate) => candidate.id === groupId)
  return group ? translate(group.titleKey, group.titleDefault) : null
}

function sectionKeywords(section: SettingsNavSection): string[] {
  const keywords = [
    ...(section.searchKeywords ?? []),
    ...section.searchEntries.flatMap((entry) => entry.keywords ?? [])
  ]
  return [...new Set(keywords)].slice(0, KEYWORDS_MAX)
}

/** The sidebar's sections as Settings builds them for this profile: the store's state, read once. */
function navigationSections(): SettingsNavSection[] {
  const state = useAppStore.getState()
  const settings = state.settings
  const isWebClient = isWebClientLocation()
  const projection = getProjectHostSetupProjectionFromState(state)
  return buildSettingsNavigationMetadata({
    isMac: isMacUserAgent(),
    isWindows: isWindowsUserAgent(),
    isWebClient,
    botsEnabled: readBotsEnabled(),
    floatingWorkspaceInSettings: isFloatingWorkspaceInSettings(settings),
    workspaceBoardAvailable: isWorkspaceBoardAvailable(settings),
    showAgentDashboardExperiment: getOptInOnlyExperimentVisibility(settings).agentDashboard,
    isLinearConnected: state.linearStatus.connected,
    accountSelfDeleteAvailable:
      !isWebClient && isOrcaAccountSelfDeleteAvailable(state.orcaProfileAuthStatus),
    mcpServersAvailable:
      readLocalRuntimeCapabilitiesOrUnknown()?.includes(MCP_SERVERS_RUNTIME_CAPABILITY) === true,
    showRemoteServerUpdates: state.remoteServerUpdates.size > 0,
    repos: state.repos,
    bots: [],
    projectGroups: [],
    projectGrouping: {
      projects: projection.projects,
      projectHostSetups: projection.setups,
      groupingSettings: getProjectGroupingSettings(settings)
    }
  })
}

async function pluginSettingsPages(pluginsGroup: string | null): Promise<SettingsPage[]> {
  const plugins = await window.api.plugins.list()
  const withSettings = await Promise.all(
    plugins.filter(isPluginEnabled).map(async (plugin) => {
      const snapshot = await window.api.plugins.getSettings?.({ pluginKey: plugin.pluginKey })
      return snapshot && snapshot.settings.length > 0 ? plugin : null
    })
  )
  return withSettings.flatMap((plugin) =>
    plugin
      ? [
          {
            id: `${PLUGIN_PAGE_PREFIX}${plugin.pluginKey}`,
            title: plugin.name,
            group: pluginsGroup,
            keywords: [plugin.pluginKey].slice(0, KEYWORDS_MAX)
          }
        ]
      : []
  )
}

/** Settings' pages a plugin can open, in sidebar order; plugin sections follow the Plugins page. */
async function listSettingsPages(): Promise<SettingsPage[]> {
  const targets = new Set<string>(SETTINGS_NAV_TARGETS)
  const sections = navigationSections().filter((section) => targets.has(section.id))
  const pages: SettingsPage[] = sections.map((section) => ({
    id: section.id,
    title: section.title,
    group: groupTitle(section.group),
    keywords: sectionKeywords(section)
  }))
  const pluginsSection = sections.find((section) => section.id === 'plugins')
  if (!pluginsSection) {
    return pages
  }
  const pluginPages = await pluginSettingsPages(groupTitle(pluginsSection.group))
  const pluginsIndex = pages.findIndex((page) => page.id === 'plugins')
  return [...pages.slice(0, pluginsIndex + 1), ...pluginPages, ...pages.slice(pluginsIndex + 1)]
}

function requestedPage(params: PluginJsonValue): string | null {
  if (typeof params !== 'object' || params === null || Array.isArray(params)) {
    return null
  }
  return typeof params.page === 'string' ? params.page : null
}

export const handlers: PluginViewExtensionHandlers = {
  'settings.pages': async () => ({ pages: await listSettingsPages() }),
  'settings.open': async (params) => {
    const page = requestedPage(params) ?? 'general'
    const pages = await listSettingsPages()
    if (!pages.some((candidate) => candidate.id === page)) {
      throw new PluginViewExtensionError('not_found', 'no settings page has this id')
    }
    if (page.startsWith(PLUGIN_PAGE_PREFIX)) {
      requestPluginPage(page.slice(PLUGIN_PAGE_PREFIX.length))
      return { opened: true, page }
    }
    const state = useAppStore.getState()
    const pane = SETTINGS_NAV_TARGETS.find((target) => target === page)
    if (!pane) {
      throw new PluginViewExtensionError('not_found', 'no settings page has this id')
    }
    state.openSettingsTarget({ pane, repoId: null })
    state.openSettingsPage()
    return { opened: true, page }
  }
}
