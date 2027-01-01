import { TOUR_PRICING, getTourPlans } from './tours.js'
import { EXPERIENCE_COPY } from './experienceCopy.js'

export const INITIAL_TRIP = {
  date: '',
  departure: '',
  people: 2,
  kids: 0,
  minutes: 90,
  stops: [],
  priorities: [],
  guideChoice: true,
  pickup: '',
  notes: '',
  contact: '',
  phone: '',
}
// Children under 3 are counted in `people`; one rides free per vehicle and
// any extra under-3s pay the regular rate, as do children aged 3 and over.
// Every vehicle costs at least the 1–2 guest rate per hour. With no
// children this is the published rule: 1–2 guests NT$600 per vehicle,
// 3 or more NT$200 per guest.
export function cleanKids(kids, people) {
  const n = Number(kids)
  if (!Number.isInteger(n) || n < 0) return 0
  return Math.min(n, Math.max(0, Number(people) || 0))
}
function freeKids(kids, vehicles) {
  return Math.min(kids, vehicles * TOUR_PRICING.freeKidsPerVehicle)
}
function hourlyFee(guests, kids, vehicles) {
  const perGuest =
    (guests - freeKids(kids, vehicles)) *
    TOUR_PRICING.threePlusHourlyPerPerson
  return Math.max(TOUR_PRICING.oneToTwoHourly * vehicles, perGuest)
}
export function estimateTour(people, minutes, kids = 0) {
  const guests = Number(people)
  const duration = Number(minutes)
  if (
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > 50 ||
    ![60, 90, 150].includes(duration)
  )
    return null
  const hours = duration / 60
  const vehicles = Math.ceil(guests / TOUR_PRICING.guestsPerVehicle)
  const total = hourlyFee(guests, cleanKids(kids, guests), vehicles) * hours
  return {
    total,
    linePrice: Math.round(total * TOUR_PRICING.lineDiscountRate),
    vehicles,
  }
}
// One line that shows how the standard total was worked out.
export function priceFormula(people, minutes, kids = 0, lang = 'zh') {
  const estimate = estimateTour(people, minutes, kids)
  if (!estimate) return ''
  const en = lang === 'en'
  const guests = Number(people)
  const children = cleanKids(kids, guests)
  const hours = Number(minutes) / 60
  const { vehicles, total } = estimate
  const nt = (n) => money(n)
  const rate = TOUR_PRICING.threePlusHourlyPerPerson
  const free = freeKids(children, vehicles)
  const paying = guests - free
  const perGuest = paying * rate
  const minimum = TOUR_PRICING.oneToTwoHourly * vehicles
  const time = en ? `${hours} h` : `${hours} 小時`
  let left
  if (guests <= 2 || minimum > perGuest)
    left = en
      ? `${nt(TOUR_PRICING.oneToTwoHourly)} per vehicle × ${vehicles} × ${time}`
      : `每車 ${nt(TOUR_PRICING.oneToTwoHourly)} × ${vehicles} 台 × ${time}`
  else if (children)
    left = en
      ? `(${nt(rate)} × ${paying} + ${free} under 3 free) × ${time}`
      : `（${nt(rate)} × ${paying} 人 + 3 歲以下免費 ${free} 位）× ${time}`
  else
    left = en
      ? `${nt(rate)} × ${guests} guests × ${time}`
      : `${nt(rate)} × ${guests} 人 × ${time}`
  return `${left} = ${nt(total)}`
}
// Accepts Taiwan mobiles (0912-345-678), landlines and international
// numbers (+81 90 1234 5678): 8–15 digits once spacing is removed.
export function cleanPhone(value) {
  return String(value ?? '').replace(/[\s\-().]/g, '')
}
export function validPhone(value) {
  return /^\+?\d{8,15}$/.test(cleanPhone(value))
}
export function money(amount) {
  return `NT$${new Intl.NumberFormat('en-US').format(amount)}`
}
export function getSights(lang) {
  const zh = [...new Set(getTourPlans('zh').flatMap((plan) => plan.stops))]
  const localized = [
    ...new Set(getTourPlans(lang).flatMap((plan) => plan.stops)),
  ]
  return zh.map((id, index) => ({ id, label: localized[index] }))
}
export function bookingSummary(trip, lang) {
  const en = lang === 'en'
  const estimate = estimateTour(trip.people, trip.minutes, trip.kids)
  const kids = cleanKids(trip.kids, trip.people)
  const pending = en ? 'To be confirmed' : '待確認'
  const route = EXPERIENCE_COPY[lang].booking.defaultRoute
  return en
    ? `Hello GtourLK, I would like to ask about a private electric tour.\n\nContact name: ${trip.contact?.trim() || pending}\nMobile: ${trip.phone?.trim() || pending}\nDate / departure: ${trip.date || pending} / ${trip.departure || pending}\nPassengers (incl. children): ${trip.people}${kids ? ` (${kids} under 3)` : ''}\nDuration: ${trip.minutes} minutes\nPick-up: ${trip.pickup || pending}\nRoute: ${route}\nOther requests: ${trip.notes || 'None specified'}\nEstimated vehicles: ${estimate?.vehicles ?? pending}\nStandard total: ${estimate ? money(estimate.total) : pending}\nOfficial LINE estimate (5% off): ${estimate ? money(estimate.linePrice) : pending}\n\nPlease confirm availability, meeting point and final fee. Campaign coupons are not included in this estimate. Thank you.`
    : `您好導鹿，我想詢問四輪電動車私人導覽：\n\n聯絡人：${trip.contact?.trim() || pending}\n手機：${trip.phone?.trim() || pending}\n日期 / 出發時間：${trip.date || pending} / ${trip.departure || pending}\n乘車人數（含兒童）：${trip.people} 位${kids ? `（3 歲以下兒童 ${kids} 位）` : ''}\n導覽時長：${trip.minutes} 分鐘\n上車地點：${trip.pickup || pending}\n路線：${route}\n其他需求：${trip.notes || '未指定'}\n預估車輛：${estimate?.vehicles ?? pending} 台\n牌價合計：${estimate ? money(estimate.total) : pending}\n官方 LINE 預約參考價（95 折）：${estimate ? money(estimate.linePrice) : pending}\n\n麻煩協助確認時段、集合地點與實際費用。試算尚未扣除活動優惠券，謝謝。`
}

// Route-card prices for a sample group: standard price, the LINE booking
// price and, for the 150-minute tour while the campaign runs, the price after
// the Lukang Kids coupon (NT$50 off each vehicle). Back to the LINE price
// automatically once the campaign ends.
export function routeCardPrice(people, minutes, couponPerVehicle = 0) {
  const estimate = estimateTour(people, minutes)
  if (!estimate) return null
  return {
    total: estimate.total,
    final: estimate.linePrice - couponPerVehicle * estimate.vehicles,
    vehicles: estimate.vehicles,
  }
}
