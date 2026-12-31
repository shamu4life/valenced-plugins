import { getAssetIdByName } from '@valenced/assets'
import Page from '@valenced/components/Page'
import SearchInput from '@valenced/components/SearchInput'
import { Design, FormSwitch } from '@valenced/discord/design'
import { useMemo, useState } from 'react'
import { ScrollView, View } from 'react-native'
import { getTargets } from './discord'
import { normalizeSettings, removeRule, searchTargets, setRule } from './rules'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import type { RuleKind, Settings } from './rules'

type Props = ComponentProps<PluginSettingsComponent<{ jsonStorage: Settings }>>

const Kinds: { kind: RuleKind; title: string; one: string }[] = [
	{ kind: 'users', title: 'People', one: 'Person' },
	{ kind: 'roles', title: 'Roles', one: 'Role' },
	{ kind: 'servers', title: 'Servers', one: 'Server' },
]

export default function SettingsComponent({
	api: { jsonStorage: storage },
}: Props) {
	const { IconButton, Stack, TableRow, TableRowGroup, TableSwitchRow } = Design
	const settings = normalizeSettings(storage.use())
	const [query, setQuery] = useState('')
	// Changes the search field's key to clear it
	const [searchKey, setSearchKey] = useState(0)

	const searching = query.trim() !== ''
	const targets = useMemo(() => (searching ? getTargets() : []), [searching])
	const results = searchTargets(targets, query)

	// Replaces the whole file. A merge would keep removed rules.
	const save = (next: Settings) => void storage.set(next, true)

	return (
		<ScrollView keyboardShouldPersistTaps="handled">
			<Page>
				<Stack spacing={24}>
					<TableRowGroup>
						<TableSwitchRow
							label="Ping by default in servers"
							subLabel="Used when no rule below matches."
							value={settings.pingByDefault}
							onValueChange={pingByDefault =>
								save({ ...settings, pingByDefault })
							}
						/>
						<TableSwitchRow
							label="Ping by default in DMs"
							subLabel="One-to-one DMs only. Group chats keep Discord's own default."
							value={settings.pingInDMs}
							onValueChange={pingInDMs => save({ ...settings, pingInDMs })}
						/>
					</TableRowGroup>

					<SearchInput
						key={searchKey}
						placeholder="Add a person, role or server"
						onChange={setQuery}
					/>

					{searching && (
						<TableRowGroup title="Search results">
							{results.length ? (
								results.map(({ kind, id, name, detail }) => {
									const exists = Object.hasOwn(settings[kind], id)
									const { one } = Kinds.find(k => k.kind === kind)!
									return (
										<TableRow
											key={`${kind}-${id}`}
											label={name}
											subLabel={[one, detail, exists && 'Already added']
												.filter(Boolean)
												.join(' · ')}
											disabled={exists}
											onPress={() => {
												save(
													setRule(settings, kind, id, {
														name,
														detail,
														ping: !settings.pingByDefault,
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

					{Kinds.map(({ kind, title }) => {
						const rules = Object.entries(settings[kind])
						if (!rules.length) return null
						return (
							<TableRowGroup key={kind} title={title}>
								{rules.map(([id, rule]) => (
									<TableRow
										key={id}
										label={rule.name}
										subLabel={[rule.ping ? 'Ping' : "Don't ping", rule.detail]
											.filter(Boolean)
											.join(' · ')}
										trailing={
											<View
												style={{
													flexDirection: 'row',
													alignItems: 'center',
													gap: 12,
												}}
											>
												<FormSwitch
													value={rule.ping}
													onValueChange={(ping: boolean) =>
														save(setRule(settings, kind, id, { ...rule, ping }))
													}
												/>
												<IconButton
													icon={getAssetIdByName('TrashIcon')!}
													variant="secondary"
													size="sm"
													accessibilityLabel={`Remove the rule for ${rule.name}`}
													onPress={() => save(removeRule(settings, kind, id))}
												/>
											</View>
										}
									/>
								))}
							</TableRowGroup>
						)
					})}
				</Stack>
			</Page>
		</ScrollView>
	)
}
