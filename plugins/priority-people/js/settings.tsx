import { getAssetIdByName } from '@valenced/assets'
import Page from '@valenced/components/Page'
import SearchInput from '@valenced/components/SearchInput'
import { Design } from '@valenced/discord/design'
import { useEffect, useMemo, useState } from 'react'
import { AppState, ScrollView } from 'react-native'
import { getUsers } from './discord'
import { getOverrides, openCategory } from './native'
import {
	normalizeSettings,
	removePerson,
	searchUsers,
	setPerson,
} from './people'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import type { Kind } from './native'
import type { Settings } from './people'

type Props = ComponentProps<PluginSettingsComponent<{ jsonStorage: Settings }>>

const Categories: { kind: Kind; label: string }[] = [
	{ kind: 'dms', label: 'Priority DMs' },
	{ kind: 'calls', label: 'Priority calls' },
]

/** Checks again when you come back from Android's settings. */
function useOverrides() {
	const [overrides, setOverrides] = useState(getOverrides)
	useEffect(() => {
		const listener = AppState.addEventListener('change', state => {
			if (state === 'active') setOverrides(getOverrides())
		})
		return () => listener.remove()
	}, [])
	return overrides
}

export default function SettingsComponent({
	api: { jsonStorage: storage },
}: Props) {
	const { Stack, TableRow, TableRowGroup, TableSwitchRow } = Design
	const settings = normalizeSettings(storage.use())
	const overrides = useOverrides()
	const [query, setQuery] = useState('')
	// Changes the search field's key to clear it
	const [searchKey, setSearchKey] = useState(0)

	const searching = query.trim() !== ''
	const users = useMemo(() => (searching ? getUsers() : []), [searching])
	const results = searchUsers(users, query)

	// Replaces the whole file. A merge would keep removed people.
	const save = (next: Settings) => void storage.set(next, true)

	return (
		<ScrollView keyboardShouldPersistTaps="handled">
			<Page>
				<Stack spacing={24}>
					<TableRowGroup title="Do Not Disturb">
						{overrides ? (
							Categories.map(({ kind, label }) => (
								<TableRow
									key={kind}
									label={label}
									subLabel={
										overrides[kind]
											? 'On. These get through Do Not Disturb.'
											: 'Off. Tap, then turn on Override Do Not Disturb.'
									}
									arrow
									onPress={() => void openCategory(kind)}
								/>
							))
						) : (
							<TableRow
								label="Not running"
								subLabel="Restart Discord. This plugin only works on Android."
							/>
						)}
					</TableRowGroup>

					<SearchInput
						key={searchKey}
						placeholder="Add a person"
						onChange={setQuery}
					/>

					{searching && (
						<TableRowGroup title="Search results">
							{results.length ? (
								results.map(({ id, name, detail }) => {
									const exists = Object.hasOwn(settings.people, id)
									return (
										<TableRow
											key={id}
											label={name}
											subLabel={[
												detail ?? 'Add by user ID',
												exists && 'Already added',
											]
												.filter(Boolean)
												.join(' · ')}
											disabled={exists}
											onPress={() => {
												save(
													setPerson(settings, id, {
														name,
														detail,
														dms: true,
														calls: true,
													}),
												)
												setQuery('')
												setSearchKey(key => key + 1)
											}}
										/>
									)
								})
							) : (
								<TableRow
									label="No matches"
									subLabel="For someone Discord hasn't loaded yet, paste their user ID."
								/>
							)}
						</TableRowGroup>
					)}

					{Object.entries(settings.people).map(([id, person]) => (
						<TableRowGroup key={id} title={person.name}>
							<TableSwitchRow
								label="DMs"
								value={person.dms}
								onValueChange={dms =>
									save(setPerson(settings, id, { ...person, dms }))
								}
							/>
							<TableSwitchRow
								label="Calls"
								value={person.calls}
								onValueChange={calls =>
									save(setPerson(settings, id, { ...person, calls }))
								}
							/>
							<TableRow
								label="Remove"
								subLabel={person.detail}
								variant="danger"
								icon={
									<TableRow.Icon
										variant="danger"
										source={getAssetIdByName('TrashIcon')!}
									/>
								}
								onPress={() => save(removePerson(settings, id))}
							/>
						</TableRowGroup>
					))}
				</Stack>
			</Page>
		</ScrollView>
	)
}
