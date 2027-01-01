import test from 'node:test'
import assert from 'node:assert/strict'
import {
  estimateTour,
  bookingSummary,
  INITIAL_TRIP,
  getSights,
  validPhone,
} from '../src/data/booking.js'

test('existing hourly rules and LINE discount at each duration', () => {
  for (const [minutes, multiplier] of [
    [60, 1],
    [90, 1.5],
    [150, 2.5],
  ]) {
    for (const people of [1, 2, 3, 5, 6, 11, 50]) {
      const total = (people <= 2 ? 600 : 200 * people) * multiplier
      assert.deepEqual(estimateTour(people, minutes), {
        total,
        linePrice: Math.round(total * 0.95),
        vehicles: Math.ceil(people / 5),
      })
    }
  }
})
test('six people are priced by total people, not two minimum vehicle charges', () => {
  assert.deepEqual(estimateTour(6, 60), {
    total: 1200,
    linePrice: 1140,
    vehicles: 2,
  })
})
test('invalid guest and duration inputs do not show a misleading quote', () => {
  for (const people of ['', 0, -1, 1.5, 51, NaN, Infinity])
    assert.equal(estimateTour(people, 90), null)
  for (const minutes of [0, 30, 61, 120, 151, NaN])
    assert.equal(estimateTour(2, minutes), null)
})
test('booking summary carries all entered fields, exact discount and disclaimer', () => {
  const trip = {
    ...INITIAL_TRIP,
    date: '2026-09-10',
    departure: '10:30',
    people: 6,
    minutes: 150,
    guideChoice: false,
    stops: ['鹿港老街', '鹿港龍山寺'],
    pickup: '停車場',
    notes: '折疊輪椅',
    contact: '陳先生',
    phone: '0912-345-678',
  }
  const zh = bookingSummary(trip, 'zh')
  for (const text of [
    '2026-09-10',
    '10:30',
    '6 位',
    '150 分鐘',
    '導鹿標準路線',
    '停車場',
    '折疊輪椅',
    '2 台',
    'NT$3,000',
    'NT$2,850',
    '尚未扣除活動優惠券',
    '聯絡人：陳先生\n手機：0912-345-678\n日期 / 出發時間：2026-09-10 / 10:30\n乘車人數（含兒童）：6 位',
    '導覽時長：150 分鐘\n上車地點：',
  ])
    assert.ok(zh.includes(text), text)
  const en = bookingSummary(trip, 'en')
  for (const text of [
    'GtourLK standard route',
    'NT$2,850',
    'Campaign coupons are not included',
    'Contact name: 陳先生\nMobile: 0912-345-678',
  ])
    assert.ok(en.includes(text), text)
})
test('guide-choice summary has no fabricated stops or booking confirmation', () => {
  const summary = bookingSummary(INITIAL_TRIP, 'zh')
  assert.ok(summary.includes('導鹿標準路線'))
  assert.ok(summary.includes('日期 / 出發時間：待確認 / 待確認'))
  assert.ok(summary.includes('麻煩協助確認'))
})
test('bilingual sights retain matching stable IDs', () => {
  assert.deepEqual(
    getSights('zh').map((s) => s.id),
    getSights('en').map((s) => s.id),
  )
  assert.equal(getSights('zh').length, 8)
})

test('phone check accepts Taiwan and international numbers, rejects junk', () => {
  for (const ok of ['0912345678', '0912-345-678', '(04) 7740-142', '+81 90 1234 5678', '+886 912 345 678'])
    assert.ok(validPhone(ok), ok)
  for (const bad of ['', '   ', '0912', 'abc12345678', '09-12', '+1234567890123456'])
    assert.equal(validPhone(bad), false, bad)
})

test('children: under 3 free (one per vehicle), ages 3–6 half price', async () => {
  const { estimateTour } = await import('../src/data/booking.js')
  // 2 adults + 2 under-3s, 60 min: one free, one at regular rate:
  // 3×200 = 600 (= vehicle minimum).
  assert.equal(estimateTour(4, 60, 2).total, 600)
  // 4 adults + 1 under-3, 60 min: child free, 4×200 = 800.
  assert.equal(estimateTour(5, 60, 1).total, 800)
  // 1 adult + 1 under-3: vehicle minimum NT$600.
  assert.equal(estimateTour(2, 60, 1).total, 600)
  // 9 adults + 1 under-3 (2 vehicles): child free, max(2×600, 9×200) = 1800.
  assert.equal(estimateTour(10, 60, 1).total, 1800)
  // 4 adults + 1 child aged 3–6, 60 min: 4×200 + 100 = 900.
  assert.equal(estimateTour(5, 60, 0, 1).total, 900)
  // 3 adults + 1 under-3 + 1 aged 3–6: 3×200 + 100 = 700.
  assert.equal(estimateTour(5, 60, 1, 1).total, 700)
})
