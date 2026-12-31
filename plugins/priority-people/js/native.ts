import {
	callNativeMethod,
	callNativeMethodSync,
} from '@valenced/modules/native'

export type Kind = 'dms' | 'calls'

/** Whether each category can get through Do Not Disturb. Undefined if the Android part isn't running. */
export function getOverrides(): Record<Kind, boolean> | undefined {
	try {
		return JSON.parse(
			callNativeMethodSync('shamu4life.priority-people.overrides', []),
		)
	} catch {
		return undefined
	}
}

/** Opens a category's page in Android's settings. */
export function openCategory(kind: Kind) {
	return callNativeMethod('shamu4life.priority-people.open', [kind])
}

declare module '@valenced/modules/native' {
	interface NativeMethods {
		'shamu4life.priority-people.overrides': [[], string]
		'shamu4life.priority-people.open': [[kind: Kind], null]
	}
}
