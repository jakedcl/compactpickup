import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clientIp } from './http'

function request(headers: Record<string, string>): Request {
  return new Request('https://compactpickup.local/api/auth/request', { headers })
}

test('clientIp prefers Vercel platform headers over X-Forwarded-For', () => {
  assert.equal(
    clientIp(
      request({
        'x-vercel-forwarded-for': '203.0.113.8',
        'x-real-ip': '203.0.113.9',
        'x-forwarded-for': '198.51.100.4, 203.0.113.8',
      }),
    ),
    '203.0.113.8',
  )
  assert.equal(
    clientIp(
      request({
        'x-real-ip': '203.0.113.8',
        'x-forwarded-for': '198.51.100.4',
      }),
    ),
    '203.0.113.8',
  )
})

test('clientIp ignores a spoofed leftmost X-Forwarded-For', () => {
  assert.equal(
    clientIp(request({ 'x-forwarded-for': '198.51.100.4, 203.0.113.8' })),
    '203.0.113.8',
  )
  assert.equal(clientIp(request({ 'x-forwarded-for': '198.51.100.4' })), '198.51.100.4')
  assert.equal(clientIp(request({})), null)
})

test('clientIp trims values and uses the first platform address', () => {
  assert.equal(
    clientIp(request({ 'x-vercel-forwarded-for': ' 203.0.113.8 , 192.0.2.1' })),
    '203.0.113.8',
  )
  assert.equal(clientIp(request({ 'x-real-ip': ' 2001:db8::1 ' })), '2001:db8::1')
})
