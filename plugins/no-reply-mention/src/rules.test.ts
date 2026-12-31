import { describe, expect, test } from 'bun:test'
import {
	applyRules,
	DefaultSettings,
	normalizeSettings,
	removeRule,
	searchTargets,
	setRule,
	shouldPing,
} from './rules'
import type { PendingReply, Settings } from './rules'

const settings = (partial: Partial<Settings>): Settings => ({
	...DefaultSettings,
	...partial,
})
const rule = (ping: boolean) => ({ name: 'x', ping })
const target = { userId: 'u1', guildId: 'g1', roleIds: ['r1', 'r2'] }

describe('shouldPing', () => {
	test('does not ping with default settings', () => {
		expect(shouldPing(DefaultSettings, target)).toBe(false)
	})
	test('uses the overall default when nothing matches', () => {
		expect(shouldPing(settings({ pingByDefault: true }), target)).toBe(true)
	})
	test('server beats the overall default', () => {
		expect(shouldPing(settings({ servers: { g1: rule(true) } }), target)).toBe(
			true,
		)
		expect(shouldPing(settings({ servers: { g2: rule(true) } }), target)).toBe(
			false,
		)
	})
	test('role beats the server', () => {
		const s = settings({
			servers: { g1: rule(true) },
			roles: { r2: rule(false) },
		})
		expect(shouldPing(s, target)).toBe(false)
	})
	test("don't ping wins when roles disagree", () => {
		const s = settings({ roles: { r1: rule(true), r2: rule(false) } })
		expect(shouldPing(s, target)).toBe(false)
	})
	test('person beats role, server and overall default', () => {
		const s = settings({
			users: { u1: rule(true) },
			roles: { r1: rule(false) },
			servers: { g1: rule(false) },
		})
		expect(shouldPing(s, target)).toBe(true)
	})
	test('falls back to the server when the member is not loaded', () => {
		const s = settings({
			roles: { r1: rule(false) },
			servers: { g1: rule(true) },
		})
		expect(shouldPing(s, { userId: 'u1', guildId: 'g1' })).toBe(true)
	})
	test('ids that look like object properties do not match', () => {
		expect(
			shouldPing(DefaultSettings, { userId: 'constructor', guildId: 'g1' }),
		).toBe(false)
	})
})

describe('applyRules', () => {
	const lookups = { getRoleIds: () => ['r1'], getOwnId: () => 'me' }
	const payload = (extra = {}) => ({
		type: 'CREATE_PENDING_REPLY',
		channel: { id: 'c1', guild_id: 'g1' },
		message: { id: 'm1', author: { id: 'u1' } },
		shouldMention: true,
		showMentionToggle: true,
		...extra,
	})
	test('turns the ping off and keeps the rest of the event', () => {
		expect(applyRules(payload(), DefaultSettings, lookups)).toEqual(
			payload({ shouldMention: false }),
		)
	})
	test('turns the ping on when a role rule says so', () => {
		const s = settings({ roles: { r1: rule(true) } })
		expect(
			applyRules(payload({ shouldMention: false }), s, lookups).shouldMention,
		).toBe(true)
	})
	test('leaves replies without a mention button alone', () => {
		const p = payload({ showMentionToggle: false, shouldMention: false })
		const s = settings({ pingByDefault: true })
		expect(applyRules(p, s, lookups)).toEqual(p)
	})
	test('one-to-one DMs only follow their own switch', () => {
		const rules = { pingByDefault: true, users: { u1: rule(true) } }
		const dm = { channel: { id: 'c1', type: 1, guild_id: null } }
		for (const shouldMention of [false, true]) {
			const p = payload({ ...dm, shouldMention })
			const ping = (s: Settings) => applyRules(p, s, lookups).shouldMention
			expect(ping(settings(rules))).toBe(false)
			expect(ping(settings({ pingInDMs: true }))).toBe(true)
		}
	})
	test('the DM switch does not change servers', () => {
		const s = settings({ pingInDMs: true })
		expect(applyRules(payload(), s, lookups).shouldMention).toBe(false)
	})
	test('leaves group chats alone, whatever the settings say', () => {
		const s = settings({
			pingByDefault: true,
			pingInDMs: true,
			users: { u1: rule(true) },
		})
		for (const shouldMention of [false, true]) {
			const channel = { id: 'c1', type: 3, guild_id: null }
			const p = payload({ channel, shouldMention })
			expect(applyRules(p, s, lookups)).toBe(p)
			expect(applyRules(p, DefaultSettings, lookups)).toBe(p)
		}
	})
	test('settings saved before the DM switch existed keep it off', () => {
		const { pingInDMs: _, ...old } = settings({ pingByDefault: true })
		expect(normalizeSettings(old).pingInDMs).toBe(false)
	})
	test('leaves replies to your own messages alone', () => {
		const p = payload({
			message: { id: 'm1', author: { id: 'me' } },
			shouldMention: false,
		})
		const s = settings({ pingByDefault: true })
		expect(applyRules(p, s, lookups)).toBe(p)
	})
	test('passes an unexpected event through untouched', () => {
		const p: PendingReply = {}
		expect(applyRules(p, DefaultSettings, lookups)).toBe(p)
	})
	test('still works when the role lookup throws', () => {
		const getRoleIds = () => {
			throw new Error('store missing')
		}
		const reply = applyRules(payload(), DefaultSettings, {
			...lookups,
			getRoleIds,
		})
		expect(reply.shouldMention).toBe(false)
	})
})

describe('editing rules', () => {
	test('adds and removes without changing the original', () => {
		const added = setRule(DefaultSettings, 'users', 'u1', rule(true))
		expect(added.users).toEqual({ u1: rule(true) })
		expect(DefaultSettings.users).toEqual({})
		expect(removeRule(added, 'users', 'u1').users).toEqual({})
		expect(added.users).toEqual({ u1: rule(true) })
	})
	test('fills in anything missing from stored settings', () => {
		expect(normalizeSettings(undefined)).toEqual(DefaultSettings)
		expect(normalizeSettings({ pingByDefault: true })).toEqual(
			settings({ pingByDefault: true }),
		)
	})
})

describe('searchTargets', () => {
	const all = [
		{ kind: 'users' as const, id: '1', name: 'Ann', detail: '@ann_b' },
		{ kind: 'roles' as const, id: '2', name: 'Bandits', detail: 'Annex' },
		{ kind: 'servers' as const, id: '3', name: 'The Annex' },
	]
	test('needs some text', () => {
		expect(searchTargets(all, '  ')).toEqual([])
	})
	test('ignores case, puts names that start with the text first', () => {
		expect(searchTargets(all, 'ANN').map(t => t.id)).toEqual(['1', '3', '2'])
	})
	test('a leading @ is ignored', () => {
		expect(searchTargets(all, '@ann_b').map(t => t.id)).toEqual(['1'])
	})
	test('several words can match the name and the server', () => {
		expect(searchTargets(all, 'band annex').map(t => t.id)).toEqual(['2'])
		expect(searchTargets(all, 'band nope')).toEqual([])
	})
	test('stops at the limit', () => {
		expect(searchTargets(all, 'ann', 2)).toHaveLength(2)
	})
	test('offers an unknown ID as a person', () => {
		expect(searchTargets(all, '123456789012345678')).toEqual([
			{
				kind: 'users',
				id: '123456789012345678',
				name: '123456789012345678',
				detail: 'Add by user ID',
			},
		])
	})
	test('finds a known target by its ID', () => {
		const known = { ...all[1]!, id: '123456789012345678' }
		expect(searchTargets([known], known.id)).toEqual([known])
	})
})
