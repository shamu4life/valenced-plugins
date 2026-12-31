import { DefaultSettings } from './people'
import SettingsComponent from './settings'
import type { Settings } from './people'

// The Android part does the work. This side only has the settings page.
export default plugin<{ jsonStorage: Settings }>({
	jsonStorage: {
		load: true,
		default: DefaultSettings,
	},
	// Without a start step, Valenced finishes starting this before it's ready to add the settings page.
	start() {},
	SettingsComponent,
})
