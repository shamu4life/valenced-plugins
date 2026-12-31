import { Stores } from '@valenced/discord/flux'
import type { Target } from './rules'

interface DiscordStores {
	UserStore: {
		getCurrentUser(): { id: string } | undefined
		getUsers(): Record<string, User>
	}
	GuildStore: { getGuilds(): Record<string, { id: string; name: string }> }
	GuildMemberStore: {
		getMember(guildId: string, userId: string): { roles?: string[] } | null
	}
	GuildRoleStore: {
		getSortedRoles(guildId: string): { id: string; name: string }[]
	}
}

interface User {
	id: string
	username: string
	globalName?: string | null
}

const stores = Stores as unknown as DiscordStores

export function getOwnId() {
	return stores.UserStore.getCurrentUser()?.id
}

export function getRoleIds(guildId: string, userId: string) {
	return stores.GuildMemberStore.getMember(guildId, userId)?.roles
}

/** Everyone Discord has loaded, plus your servers and their roles. */
export function getTargets(): Target[] {
	const me = getOwnId()
	const targets: Target[] = []

	for (const user of Object.values(stores.UserStore.getUsers())) {
		if (user.id === me) continue
		targets.push({
			kind: 'users',
			id: user.id,
			name: user.globalName || user.username,
			detail: `@${user.username}`,
		})
	}

	for (const guild of Object.values(stores.GuildStore.getGuilds())) {
		targets.push({ kind: 'servers', id: guild.id, name: guild.name })
		for (const role of stores.GuildRoleStore.getSortedRoles(guild.id)) {
			// @everyone has the server's ID. The server rule covers it.
			if (role.id === guild.id) continue
			targets.push({
				kind: 'roles',
				id: role.id,
				name: role.name,
				detail: guild.name,
			})
		}
	}

	return targets
}
