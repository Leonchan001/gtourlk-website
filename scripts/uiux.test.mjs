import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

test('home page shows price, rating and booking contacts without scrolling to the form', () => {
  for (const file of ['dist/index.html', 'dist/en/index.html']) {
    const html = fs.readFileSync(file, 'utf8')
    const hero = html.slice(html.indexOf('id="top"'), html.indexOf('</section>', html.indexOf('id="top"')))
    assert.match(hero, /hero-facts/)
    assert.match(hero, /NT\$600/)
    assert.match(hero, /Google 5\.0/)
    // The two mid-page LINE prompts repeated the floating bar; they are gone.
    assert.equal((html.match(/class="mid-cta"/g) || []).length, 0)
    // The booking form comes straight after pricing, so it sits higher on the page.
    assert.ok(html.indexOf('id="pricing"') < html.indexOf('id="contact"'), 'pricing comes before the booking form')
    assert.ok(html.indexOf('id="contact"') < html.indexOf('id="faq"'), 'booking form comes before the FAQ')
  }
})

test('Chinese home page drops decorative English section labels', () => {
  const html = fs.readFileSync('dist/index.html', 'utf8')
  for (const label of ['THE LUKANG JOURNAL', 'LUKANG ROUTE ATLAS', 'A clear price', 'Before you arrive', 'The art of taking your time'])
    assert.ok(!html.includes(label), label)
})

test('sight pages prefill the LINE message with the sight and show the price', () => {
  const html = fs.readFileSync('dist/places/old-street/index.html', 'utf8')
  const prefilled = [...html.matchAll(/href="(https:\/\/line\.me\/R\/oaMessage\/@lk167\/\?[^"]+)"/g)].map((m) => decodeURIComponent(m[1]))
  assert.ok(prefilled.some((href) => href.includes('鹿港老街')))
  assert.match(html, /lp-cta-price/)
  assert.match(html, /tel:\+886927013167/)
})

test('passenger limit, local rides and the deposit rule match what leon confirmed', () => {
  const zh = fs.readFileSync('dist/index.html', 'utf8')
  const en = fs.readFileSync('dist/en/index.html', 'utf8')
  assert.match(zh, /5 位乘客（不含司機）/)
  assert.ok(!zh.includes('位成人'))
  assert.match(zh, /看醫生、回診/)
  assert.match(zh, /團體或包車預約，我們會另外和你確認是否需要訂金；其他預約不用先付。/)
  assert.match(en, /five passengers per vehicle, not counting the driver/)
  // The form now asks for adults and children (leon, 2026-12-14); the passenger limit still counts everyone.
  assert.ok(!/\b(?:five|5) adults\b/i.test(en))
  assert.match(en, /doctor’s appointments and follow-up visits/)
  assert.match(en, /whether a deposit is needed/)
  assert.equal((zh.match(/class="payment-note"/g) || []).length, 2)
})
