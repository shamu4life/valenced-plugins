export interface Person {
	/** Name when they were added. Only used for display. */
	name: string
	detail?: string
	dms: boolean
	calls: boolean
}

/** Native reads this from `storage.json`. Keep the names in sync with `People.kt`. */
export interface Settings {
	/** By Discord user ID */
	people: Record<string, Person>
}

export const DefaultSettings: Settings = { people: {} }

export function normalizeSettings(
	stored: Partial<Settings> | undefined,
): Settings {
	return { ...DefaultSettings, ...stored }
}

export function setPerson(
	settings: Settings,
	id: string,
	person: Person,
): Settings {
	return { ...settings, people: { ...settings.people, [id]: person } }
}

export function removePerson(settings: Settings, id: string): Settings {
	const { [id]: _, ...people } = settings.people
	return { ...settings, people }
}

export interface User {
	id: string
	name: string
	detail?: string
}

export function searchUsers(
	users: readonly User[],
	text: string,
	limit = 25,
): User[] {
	const query = text.trim().replace(/^@/, '').toLowerCase()
	if (!query) return []

	const ranked: [rank: number, user: User][] = []
	for (const user of users) {
		const name = user.name.toLowerCase()
		const detail = user.detail?.toLowerCase() ?? ''
		if (user.id === query || name.startsWith(query)) ranked.push([0, user])
		else if (name.includes(query) || detail.includes(query))
			ranked.push([1, user])
	}
	if (!ranked.length && /^\d{17,20}$/.test(query))
		return [{ id: query, name: query }]

	return ranked
		.sort(([a], [b]) => a - b)
		.slice(0, limit)
		.map(([, user]) => user)
}
