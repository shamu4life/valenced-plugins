// Based on Vencord's NoReplyMention plugin
// Copyright (c) 2022 Vendicated and contributors, GPL-3.0-or-later
// https://github.com/Vendicated/Vencord/tree/main/src/plugins/noReplyMention

import { onFluxEventDispatched } from '@valenced/discord/flux'
import { getOwnId, getRoleIds } from './discord'
import { applyRules, DefaultSettings, normalizeSettings } from './rules'
import SettingsComponent from './settings'
import type { PendingReply, Settings } from './rules'

export default plugin<{ jsonStorage: Settings }>({
	jsonStorage: {
		load: true,
		default: DefaultSettings,
	},
	start({ cleanup, jsonStorage }) {
		cleanup(
			// Returning nothing would block the reply, so this always returns the event.
			onFluxEventDispatched<PendingReply>('CREATE_PENDING_REPLY', reply =>
				applyRules(reply, normalizeSettings(jsonStorage.cache), {
					getRoleIds,
					getOwnId,
				}),
			),
		)
	},
	SettingsComponent,
})
