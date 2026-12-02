import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

// Run the same TypeScript rules as the browser on all Node versions supported by Vite.
const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, watch: null },
})
const { activateOrganizationPro, emptyBook, issueInvite, registerMember, joinNetwork, applyConfirmation, proUntil, PRO_WEEK } =
  await vite.ssrLoadModule('/src/features/invite/rules.ts')
const { confirmation } = await vite.ssrLoadModule('/src/features/invite/links.ts')
await vite.close()

const dec31 = Date.parse('2026-12-31T17:59:59.999Z')
const jan1 = dec31 + 1

test('five slots per account reset at midnight in Dhaka, including the year boundary', () => {
  const book = emptyBook()
  const sender = registerMember(book, 'sender@example.com')
  const codes = Array.from({ length: 5 }, () => issueInvite(book, sender, dec31))
  assert.equal(new Set(codes).size, 5)
  assert.equal(issueInvite(book, registerMember(book, ' SENDER@example.com '), dec31), null)
  assert.ok(issueInvite(book, registerMember(book, 'other@example.com'), dec31))
  assert.ok(issueInvite(book, sender, jan1))
})

test('only a fresh registration and explicit opt-in qualify, once per link', () => {
  const book = emptyBook()
  const sender = registerMember(book, 'sender@example.com')
  const owner = book.members[sender].id
  const code = issueInvite(book, sender, dec31)
  const existing = registerMember(book, 'existing@example.com')
  assert.equal(joinNetwork(book, registerMember(book, 'sender@example.com', code), code, dec31), 'ineligible')
  assert.equal(registerMember(book, 'existing@example.com', code), existing)
  assert.equal(joinNetwork(book, existing, code, dec31), 'ineligible')
  const friend = registerMember(book, 'friend@example.com', code)
  assert.equal(
    applyConfirmation(book, sender, confirmation(code, book.members[friend].referralTag), dec31),
    'ineligible',
  )
  assert.equal(proUntil(book.invitations, owner), 0)
  assert.equal(joinNetwork(book, friend, code, jan1), 'credited')
  joinNetwork(book, friend, code, jan1 + 2000)
  const second = registerMember(book, 'another@example.com', code)
  assert.equal(joinNetwork(book, second, code, jan1 + 3000), 'ineligible')
  assert.equal(proUntil(book.invitations, owner), jan1 + PRO_WEEK)
  assert.equal(proUntil(book.invitations, book.members[friend].id), 0)
})

test('portable confirmations credit the issuing account once and extend active Pro weeks', () => {
  const issuer = emptyBook()
  const key = registerMember(issuer, 'sender@example.com')
  const owner = issuer.members[key].id
  function remoteReceipt(email, code) {
    const remote = emptyBook()
    const friend = registerMember(remote, email, code)
    assert.equal(joinNetwork(remote, friend, code, jan1), 'confirmation')
    return confirmation(code, remote.members[friend].referralTag)
  }
  const first = issueInvite(issuer, key, dec31)
  const receipt = remoteReceipt('friend@example.com', first)
  assert.equal(applyConfirmation(issuer, registerMember(issuer, 'other@example.com'), receipt, jan1), 'ineligible')
  assert.equal(applyConfirmation(issuer, key, remoteReceipt('sender@example.com', first), jan1), 'ineligible')
  assert.equal(applyConfirmation(issuer, key, receipt, jan1), 'credited')
  assert.equal(applyConfirmation(issuer, key, receipt, jan1 + 1), 'already')
  const second = issueInvite(issuer, key, jan1)
  assert.equal(applyConfirmation(issuer, key, remoteReceipt('FRIEND@example.com', second), jan1), 'ineligible')
  assert.equal(applyConfirmation(issuer, key, remoteReceipt('two@example.com', second), jan1 + 1), 'credited')
  assert.equal(proUntil(issuer.invitations, owner), jan1 + 2 * PRO_WEEK)
  const later = jan1 + 3 * PRO_WEEK
  const third = issueInvite(issuer, key, later)
  assert.equal(applyConfirmation(issuer, key, remoteReceipt('three@example.com', third), later), 'credited')
  assert.equal(proUntil(issuer.invitations, owner), later + PRO_WEEK)
})

test('organization sponsorship belongs to the chosen member and preserves their invites and referral credit', () => {
  const book = emptyBook()
  const sender = registerMember(book, 'sender@example.com')
  const code = issueInvite(book, sender, jan1)
  const friend = registerMember(book, 'friend@example.com', code)
  assert.equal(joinNetwork(book, friend, code, jan1), 'credited')
  assert.throws(() => activateOrganizationPro(book, sender, 'unknown-partner'))
  assert.equal(book.members[sender].organizationId, undefined)

  activateOrganizationPro(book, sender, 'shaluk')
  activateOrganizationPro(book, sender, 'shaluk')
  assert.equal(JSON.parse(JSON.stringify(book)).members[sender].organizationId, 'shaluk')
  activateOrganizationPro(book, sender, 'shiuli')
  assert.equal(book.members[sender].organizationId, 'shiuli')
  assert.equal(book.members[friend].organizationId, undefined)
  assert.equal(book.members[sender].joinedAt, undefined)
  assert.equal(book.invitations.length, 1)
  assert.equal(proUntil(book.invitations, book.members[sender].id), jan1 + PRO_WEEK)
})
