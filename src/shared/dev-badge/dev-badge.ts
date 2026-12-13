export const DEV_BADGE_ENV_VAR = 'ORCA_DEV_BADGE'

const DEV_BADGE_ARGUMENT_PREFIX = '--orca-dev-badge='

export function resolveDevBadgeText(env: Record<string, string | undefined>): string | undefined {
  return env[DEV_BADGE_ENV_VAR]?.trim() || undefined
}

export function formatDevBadgeArgument(text: string): string {
  return `${DEV_BADGE_ARGUMENT_PREFIX}${encodeURIComponent(text)}`
}

export function parseDevBadgeArgument(argv: readonly string[]): string | undefined {
  const argument = argv.find((value) => value.startsWith(DEV_BADGE_ARGUMENT_PREFIX))
  if (!argument) {
    return undefined
  }
  try {
    return decodeURIComponent(argument.slice(DEV_BADGE_ARGUMENT_PREFIX.length)).trim() || undefined
  } catch {
    return undefined
  }
}

export function withDevBadgeTitle(title: string, badge: string): string {
  const suffix = ` [${badge}]`
  return title.endsWith(suffix) ? title : `${title}${suffix}`
}
