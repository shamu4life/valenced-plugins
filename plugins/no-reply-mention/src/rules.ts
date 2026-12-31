export interface Rule {
	/** Name when the rule was added. Only used for display. */
	name: string
	/** Second line in the list, such as the server a role belongs to. */
	detail?: string
	ping: boolean
}

export type RuleKind = 'users' | 'roles' | 'servers'

export interface Settings extends Record<RuleKind, Record<string, Rule>> {
	pingByDefault: boolean
	/** One-to-one DMs only. */
	pingInDMs: boolean
}

export const DefaultSettings: Settings = {
	pingByDefault: false,
	pingInDMs: false,
	users: {},
	roles: {},
	servers: {},
}

export function normalizeSettings(
	stored: Partial<Settings> | undefined,
): Settings {
	return { ...DefaultSettings, ...stored }
}

export interface ReplyTarget {
	userId: string
	guildId: string
	roleIds?: readonly string[]
}

const find = (rules: Record<string, Rule>, id: string) =>
	Object.hasOwn(rules, id) ? rules[id] : undefined

/** The most specific rule wins: person, then role, then server, then the default. */
export function shouldPing(settings: Settings, target: ReplyTarget): boolean {
	const user = find(settings.users, target.userId)
	if (user) return user.ping

	const roles = (target.roleIds ?? [])
		.map(id => find(settings.roles, id))
		.filter(rule => rule !== undefined)
	if (roles.length) return roles.every(rule => rule.ping)

	const server = find(settings.servers, target.guildId)
	return server ? server.ping : settings.pingByDefault
}

export interface PendingReply {
	channel?: { type?: number; guild_id?: string | null }
	message?: { author?: { id?: string } }
	shouldMention?: boolean
	showMentionToggle?: boolean
}

export interface Lookups {
	getRoleIds(guildId: string, userId: string): string[] | undefined
	getOwnId(): string | undefined
}

/** Discord's channel type for a one-to-one DM. */
const DirectMessage = 1

export function applyRules<T extends PendingReply>(
	reply: T,
	settings: Settings,
	{ getRoleIds, getOwnId }: Lookups,
): T {
	const userId = reply.message?.author?.id
	// Without the @ button there would be no way to undo the plugin's choice.
	if (!userId || reply.showMentionToggle === false) return reply
	if (userId === getOwnId()) return reply

	if (reply.channel?.type === DirectMessage)
		return { ...reply, shouldMention: settings.pingInDMs }

	// Group chats keep Discord's own default.
	const guildId = reply.channel?.guild_id
	if (!guildId) return reply

	let roleIds: string[] | undefined
	try {
		roleIds = getRoleIds(guildId, userId)
	} catch {
		// Without roles, the server and default rules still apply.
	}

	return {
		...reply,
		shouldMention: shouldPing(settings, { userId, guildId, roleIds }),
	}
}

export function setRule(
	settings: Settings,
	kind: RuleKind,
	id: string,
	rule: Rule,
): Settings {
	return { ...settings, [kind]: { ...settings[kind], [id]: rule } }
}

export function removeRule(
	settings: Settings,
	kind: RuleKind,
	id: string,
): Settings {
	const { [id]: _, ...rest } = settings[kind]
	return { ...settings, [kind]: rest }
}

export interface Target {
	kind: RuleKind
	id: string
	name: string
	detail?: string
}

export function searchTargets(
	targets: readonly Target[],
	text: string,
	limit = 25,
): Target[] {
	const query = text.trim().replace(/^@/, '').toLowerCase()
	if (!query) return []
	const words = query.split(/\s+/)

	const ranked: [rank: number, target: Target][] = []
	for (const target of targets) {
		const name = target.name.toLowerCase()
		const all = `${name} ${target.detail?.toLowerCase() ?? ''}`
		if (target.id === query || name.startsWith(query)) ranked.push([0, target])
		else if (name.includes(query)) ranked.push([1, target])
		else if (words.every(word => all.includes(word))) ranked.push([2, target])
	}
	if (!ranked.length && /^\d{17,20}$/.test(query))
		return [{ kind: 'users', id: query, name: query, detail: 'Add by user ID' }]

	return ranked
		.sort(([a], [b]) => a - b)
		.slice(0, limit)
		.map(([, target]) => target)
}
