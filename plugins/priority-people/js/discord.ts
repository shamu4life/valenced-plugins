import { Stores } from '@valenced/discord/flux'
import type { User } from './people'

interface UserStore {
	getCurrentUser(): { id: string } | undefined
	getUsers(): Record<
		string,
		{ id: string; username: string; globalName?: string | null }
	>
}

/** Everyone Discord has loaded, except you. */
export function getUsers(): User[] {
	const { UserStore } = Stores as unknown as { UserStore: UserStore }
	const me = UserStore.getCurrentUser()?.id

	return Object.values(UserStore.getUsers())
		.filter(user => user.id !== me)
		.map(user => ({
			id: user.id,
			name: user.globalName || user.username,
			detail: `@${user.username}`,
		}))
}
