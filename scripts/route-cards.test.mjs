import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { routeCardPrice } from '../src/data/booking.js'
import { COUPON_PER_VEHICLE, CAMPAIGN_END, isCampaignActive } from '../src/data/campaign.js'
import { landingAnalytics } from '../src/pagePerf.js'

test('route card prices follow the published rates and the LINE discount', () => {
  assert.deepEqual(routeCardPrice(2, 60), { total: 600, final: 570, vehicles: 1 })
  assert.deepEqual(routeCardPrice(5, 60), { total: 1000, final: 950, vehicles: 1 })
  assert.deepEqual(routeCardPrice(2, 90), { total: 900, final: 855, vehicles: 1 })
  assert.deepEqual(routeCardPrice(5, 90), { total: 1500, final: 1425, vehicles: 1 })
  // 150 minutes during the campaign: NT$50 off each vehicle after the 5% discount.
  assert.equal(routeCardPrice(2, 150, COUPON_PER_VEHICLE).final, 1375)
  assert.equal(routeCardPrice(5, 150, COUPON_PER_VEHICLE).final, 2325)
  // After the campaign the card is back to the LINE price.
  assert.equal(routeCardPrice(2, 150).final, 1425)
  assert.equal(isCampaignActive(CAMPAIGN_END), false)
})

test('home page shows three route cards with prices and no review annotation', () => {
  for (const file of ['dist/index.html', 'dist/en/index.html']) {
    const html = fs.readFileSync(file, 'utf8')
    const routes = html.slice(html.indexOf('id="routes"'), html.indexOf('id="route-map-title"'))
    assert.equal((routes.match(/class="route-card( is-chosen)?"/g) || []).length, 3)
    assert.equal((routes.match(/data-analytics-cta="route_card"/g) || []).length, 3)
    assert.match(routes, /NT\$570/)
    assert.match(routes, /NT\$1,425/)
  }
  assert.ok(!fs.readFileSync('dist/index.html', 'utf8').includes('改版重點'))
})

test('hero button opens the price calculator and is tracked', () => {
  const html = fs.readFileSync('dist/index.html', 'utf8')
  const hero = html.slice(html.indexOf('id="top"'), html.indexOf('</section>', html.indexOf('id="top"')))
  assert.match(hero, /href="#contact"[^>]*data-analytics-cta="hero"[^>]*>試算價格／預約/)
})

test('route pages link to the calculator with their tour length preselected', () => {
  for (const [lang, prefix] of [['zh', ''], ['en', '/en']]) {
    for (const minutes of [60, 90, 150]) {
      const html = fs.readFileSync(`dist${prefix}/tours/${minutes}-minutes/index.html`, 'utf8')
      assert.ok(html.includes(`href="${prefix}/?tour=${minutes}#contact"`), `${lang} ${minutes}`)
      assert.match(html, /data-analytics-cta="tour_page_hero"/)
      assert.match(html, /data-analytics-cta="tour_page_cta"/)
    }
  }
  const sixty = fs.readFileSync('dist/tours/60-minutes/index.html', 'utf8')
  assert.match(sixty, /60 分鐘和 90 分鐘差在哪/)
  assert.match(sixty, /適合誰/)
  assert.match(sixty, /lp-stop-with-photo/)
})

test('route page analytics records price-calculator taps', () => {
  assert.match(landingAnalytics('G-TEST1234'), /'calc_click'/)
})

test('90-minute card says most popular; older relatives are pointed to the longer tours', () => {
  const zh = fs.readFileSync('dist/index.html', 'utf8')
  assert.match(zh, /route-card-badge">最多人選</)
  assert.match(fs.readFileSync('dist/en/index.html', 'utf8'), /route-card-badge">Most popular</)
  const page = (m, prefix = '') => fs.readFileSync(`dist${prefix}/tours/${m}-minutes/index.html`, 'utf8')
  assert.ok(!page(60).includes('帶長輩'))
  assert.match(page(60), /預算有限/)
  for (const m of [90, 150]) {
    assert.match(page(m), /帶長輩，坐車慢慢看不用走路/)
    assert.match(page(m, '/en'), /Travelling with older relatives/)
  }
})
