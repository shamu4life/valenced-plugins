import { describe, expect, test } from 'bun:test'
import {
	DefaultSettings,
	normalizeSettings,
	removePerson,
	searchUsers,
	setPerson,
} from './people'

const ana = { name: 'Ana', detail: '@ana', dms: true, calls: true }
const ben = { name: 'Ben', detail: '@ben', dms: true, calls: false }

describe('settings', () => {
	test('start with nobody', () => {
		expect(normalizeSettings(undefined)).toEqual({ people: {} })
		expect(normalizeSettings({})).toEqual({ people: {} })
	})

	test('adding, changing and removing people leaves the others alone', () => {
		const both = setPerson(setPerson(DefaultSettings, '1', ana), '2', ben)
		expect(both.people).toEqual({ '1': ana, '2': ben })

		const muted = setPerson(both, '1', { ...ana, calls: false })
		expect(muted.people['1']).toEqual({ ...ana, calls: false })
		expect(muted.people['2']).toEqual(ben)

		expect(removePerson(both, '1').people).toEqual({ '2': ben })
		expect(both.people).toEqual({ '1': ana, '2': ben })
		expect(DefaultSettings.people).toEqual({})
	})
})

describe('search', () => {
	const users = [
		{ id: '111111111111111111', name: 'Joanna', detail: '@jo' },
		{ id: '222222222222222222', name: 'Anna', detail: '@anna.b' },
		{ id: '333333333333333333', name: 'Zed', detail: '@banana' },
	]
	const names = (text: string) => searchUsers(users, text).map(u => u.name)

	test('puts names that start with the text first', () => {
		expect(names('ann')).toEqual(['Anna', 'Joanna'])
	})

	test('finds usernames, with or without the @', () => {
		expect(names('banana')).toEqual(['Zed'])
		expect(names('@jo')).toEqual(['Joanna'])
	})

	test('finds a known user by ID', () => {
		expect(names('333333333333333333')).toEqual(['Zed'])
	})

	test('offers an unknown user ID', () => {
		expect(searchUsers(users, ' 444444444444444444 ')).toEqual([
			{ id: '444444444444444444', name: '444444444444444444' },
		])
	})

	test('returns nothing for blank or unknown text', () => {
		expect(names('  ')).toEqual([])
		expect(names('nobody')).toEqual([])
		expect(names('12345')).toEqual([])
	})

	test('stops at the limit', () => {
		expect(searchUsers(users, 'an', 2)).toHaveLength(2)
	})
})
