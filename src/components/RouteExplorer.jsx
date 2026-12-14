import { useEffect, useRef, useState } from 'react'
import { getTourPlans } from '../data/tours'
import { EXPERIENCE_COPY } from '../data/experienceCopy'
import { ATLAS_STOPS } from '../data/atlas'
import { MORE_PLACES } from '../data/morePlaces'
import { ATLAS_STORIES } from '../data/atlasStories'
import { ATLAS_PHOTOS, creditText } from '../data/atlasPhotos'
import { atlasSources } from '../data/atlasSources'
import { ATLAS_ITINERARIES } from '../data/atlasItineraries'
import { MEDIA, MEDIA_CREDITS } from '../data/media'
import { placePath, placesPath } from '../data/pages'
import TownMap, { MAP_PLACES } from './TownMap'
import LandmarkDrawing from './LandmarkDrawing'
import { useLanguage } from '../i18n'
import { SITE_COPY } from '../data/siteCopy'
import { money, routeCardPrice } from '../data/booking'
import { TOUR_PRICING } from '../data/tours'
import { COUPON_MINUTES, COUPON_PER_VEHICLE, isCampaignActive } from '../data/campaign'
import './RouteExplorer.css'

const PLACES = [...ATLAS_STOPS, ...MORE_PLACES]
const DRAWING = { 鹿港天后宮: 'tianhou', 鹿港龍山寺: 'longshan', 辜家大宅: 'house', 桂花巷藝術村: 'arts' }
const UI = {
  zh: {
    overview: { 60: '從北鹿港開始，認識天后宮、老街與桂花巷。', 90: '把時間留給廟宇與巷弄，從老街讀到龍山寺。', 150: '為宅邸、廟宇與老街多留一些時間，從容認識南北鹿港。' },
    total: (km, m) => `步行示意：景點間距離合計約 ${m.toLocaleString('en')} 公尺。全程搭車，不必走完。`,
    hopOff: '通常下車走走：',
    hopOffDefault: '導覽員會挑一兩站下車走走，其餘在車上解說。',
    easy: '想少走路？長輩、輪椅或嬰兒車請預約時告知，可改成多在車上解說；想改上車點（例如民宿），也請事先確認。',
    walk: (m) => `相距約 ${m} 公尺`,
    others: '地圖上的其他景點', all: '全部 16 處景點', outside: '不在這條路線上，可與導覽員討論',
    more: '看完整介紹', cta: minutes => `詢問 ${minutes} 分鐘行程`, ctaSub: '下一步填寫日期與人數，由導鹿確認安排。',
    note: '路線為步行示意，不是車行路線或固定停靠；實際行程依需求、上下車地點、路況與停留時間安排。地圖街道依 OpenStreetMap 繪製，上北下南、東西南北等比例。',
    license: '照片授權',
    cardsIntro: '三種時長並排比較，選一條路線就帶入下方試算。實際停靠點依當日路況與旅客狀況調整，出發前會再和你確認。',
    minutes: '分鐘',
    featured: '最多人選',
    fit: '適合：',
    guests: n => `${n} 人`,
    standard: '原價',
    choose: '選這條路線',
    chosen: '已選，往下試算',
    viewMap: '看地圖路線',
    cardStops: { 60: '天后宮 → 老街 → 桂花巷藝術村', 90: '天后宮 → 新祖宮 → 桂花巷 → 摸乳巷 → 龍山寺 → 九曲巷', 150: '90 分鐘路線＋丁家大宅、謝家甕牆、民俗文物館（辜家大宅）' },
    cardsNote: coupon => `計價方式：1–2 人每車 NT$${TOUR_PRICING.oneToTwoHourly}／小時；3 人以上每人 NT$${TOUR_PRICING.threePlusHourlyPerPerson}／小時。上方為 LINE 預約 95 折後價格${coupon ? `；150 分鐘已再扣鹿港囝仔優惠券每車 NT$${COUPON_PER_VEHICLE}（至 2/28）` : ''}。`,
    mapTitle: '在地圖上看路線',
  },
  en: {
    overview: { 60: 'Begin in northern Lukang with Tianhou, the old streets and Osmanthus Alley.', 90: 'Make time for temples and historic lanes, from the old streets to Longshan.', 150: 'Allow more time for mansions, temples and old streets across northern and southern Lukang.' },
    total: (km) => `Walking guide only: about ${km} km between sights in total. You ride the whole way and never need to walk it all.`,
    hopOff: 'We usually stop and walk at: ',
    hopOffDefault: 'Your guide stops for a short walk at one or two sights and explains the rest from the vehicle.',
    easy: 'Want less walking? Tell us about older guests, wheelchairs or strollers when you book, and your guide can explain more from the vehicle. Want a different pickup point, such as your guesthouse? Please confirm it in advance.',
    walk: (m) => `About ${m} m apart`,
    others: 'Also on the map', all: 'All 16 places', outside: 'Not on this route; ask your guide about adding it',
    more: 'Read the full guide', cta: minutes => `Enquire about ${minutes} minutes`, ctaSub: 'Next, add your date and group size. Your guide will confirm the arrangements.',
    note: 'The line shows an example walk, not a vehicle route or guaranteed stops. Your guide adapts the visit to your interests, pickup point, traffic and time at each place. Streets drawn from OpenStreetMap, north up, true to scale.',
    license: 'Photo license',
    cardsIntro: 'Compare the three lengths side by side. Choose a route and the price calculator below fills in for you. Stops can change with traffic and your group; your guide confirms before you set off.',
    minutes: 'minutes',
    featured: 'Most popular',
    fit: 'Best for: ',
    guests: n => `${n} guests`,
    standard: 'Standard',
    choose: 'Choose this route',
    chosen: 'Chosen. See your price below',
    viewMap: 'See it on the map',
    cardStops: { 60: 'Tianhou Temple → Old Street → Osmanthus Alley', 90: 'Tianhou → Xinzu Temple → Osmanthus Alley → Molu Lane → Longshan Temple → Nine-Turns Lane', 150: 'The 90-minute route, plus Ding Family Mansion, the Xie urn wall and the Folk Arts Museum (Koo Family Mansion)' },
    cardsNote: coupon => `Pricing: 1–2 guests NT$${TOUR_PRICING.oneToTwoHourly} per vehicle per hour; 3+ guests NT$${TOUR_PRICING.threePlusHourlyPerPerson} per guest per hour. Prices shown include the 5% LINE booking discount${coupon ? `; the 150-minute tour also includes the NT$${COUPON_PER_VEHICLE}-per-vehicle Lukang Kids coupon (until Feb 28)` : ''}.`,
    mapTitle: 'See the routes on the map',
  },
}

function photoFor(place, lang) {
  const photo = ATLAS_PHOTOS[place.id]
  if (photo) return { sources: atlasSources(photo.src, photo.width), src: photo.src, width: photo.width, height: photo.height, position: photo.position, alt: photo.alt, source: photo.source, credit: `${creditText(photo.author, lang)}${photo.year ? ` (${photo.year})` : ''}`, license: creditText(photo.license, lang), licenseUrl: photo.licenseUrl }
  const key = ATLAS_STORIES[place.id]?.photoKey
  const media = key && MEDIA[key]
  const credit = key && MEDIA_CREDITS[key]
  return media ? { sources: media.sources, src: media.src, width: media.width, height: media.height, position: media.position, alt: media.alt, source: credit?.source, creditByLang: credit, licenseUrl: credit?.license } : null
}

function Visual({ place, lang, large = false }) {
  const [failed, setFailed] = useState(false)
  const photo = photoFor(place, lang)
  if (!photo || failed) return <span className="route-stop-visual is-drawing" aria-hidden="true"><LandmarkDrawing kind={DRAWING[place.id] || 'lane'} /></span>
  return (
    <figure className="route-stop-visual">
      <picture>
        {photo.sources && <>
          <source type="image/avif" srcSet={photo.sources.avif} sizes={large ? '(min-width: 900px) 40vw, 90vw' : '84px'} />
          <source type="image/webp" srcSet={photo.sources.webp} sizes={large ? '(min-width: 900px) 40vw, 90vw' : '84px'} />
        </>}
        <img src={photo.src} alt={large ? photo.alt?.[lang] || place[lang].name : ''} width={photo.width} height={photo.height} loading="lazy" decoding="async" style={{ objectPosition: photo.position || 'center' }} onError={() => setFailed(true)} />
      </picture>
      {large && photo.source && <figcaption><a href={photo.source} target="_blank" rel="noreferrer">{photo.creditByLang ? photo.creditByLang[lang] : `${place[lang].name} · ${photo.credit}`}</a>{photo.licenseUrl && <> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license || UI[lang].license}</a></>}</figcaption>}
    </figure>
  )
}

function Story({ place, lang }) {
  const story = ATLAS_STORIES[place.id]
  return (
    <div className="route-stop-story">
      <Visual place={place} lang={lang} large />
      <p>{story?.[lang].story || place[lang].detail}</p>
      <a href={placePath(lang, place.id)}>{UI[lang].more}<span aria-hidden="true"> →</span></a>
    </div>
  )
}


const CARD_PHOTO = { 60: '鹿港天后宮', 90: 'townOverview', 150: '辜家大宅' }
const CARD_SIZES = '(min-width: 900px) 30vw, 82vw'

function cardPhoto(minutes, lang) {
  const key = CARD_PHOTO[minutes]
  const place = PLACES.find(item => item.id === key)
  if (place) return photoFor(place, lang)
  const media = MEDIA[key]
  return media ? { ...media } : null
}

function CardPhoto({ minutes, lang }) {
  const photo = cardPhoto(minutes, lang)
  if (!photo) return null
  return (
    <figure className="route-card-photo">
      <picture>
        {photo.sources && <>
          <source type="image/avif" srcSet={photo.sources.avif} sizes={CARD_SIZES} />
          <source type="image/webp" srcSet={photo.sources.webp} sizes={CARD_SIZES} />
        </>}
        <img src={photo.src} alt={photo.alt?.[lang] || ''} width={photo.width} height={photo.height} loading="lazy" decoding="async" style={{ objectPosition: photo.position || 'center' }} />
      </picture>
      {photo.source && photo.credit && <figcaption><a href={photo.source} target="_blank" rel="noreferrer">{photo.credit}</a>{photo.licenseUrl && <> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license || UI[lang].license}</a></>}</figcaption>}
    </figure>
  )
}

// Three route cards side by side (a swipeable row on phones). Choosing one
// sets the calculator's duration and takes the guest to the booking form.
function RouteCards({ plans, lang, chosen, onChoose, onShowMap }) {
  const ui = UI[lang]
  const { clock } = useLanguage()
  const coupon = isCampaignActive(clock)
  return (
    <>
      <ul className="route-cards" aria-label={EXPERIENCE_COPY[lang].route.label}>
        {plans.map(plan => {
          const off = coupon && plan.minutes === COUPON_MINUTES ? COUPON_PER_VEHICLE : 0
          const isChosen = chosen === plan.minutes
          return (
            <li key={plan.minutes} className={`route-card${isChosen ? ' is-chosen' : ''}`}>
              <CardPhoto minutes={plan.minutes} lang={lang} />
              {plan.featured && <span className="route-card-badge">{ui.featured}</span>}
              <div className="route-card-body">
                <h3><span className="route-card-minutes">{plan.minutes} {ui.minutes}</span> <small>{plan.title}</small></h3>
                <p className="route-card-stops">{ui.cardStops[plan.minutes]}</p>
                <p className="route-card-fit">{ui.fit}{plan.fit}</p>
                <dl className="route-card-prices">
                  {[2, 5].map(people => {
                    const price = routeCardPrice(people, plan.minutes, off)
                    return (
                      <div key={people}>
                        <dt>{ui.guests(people)}</dt>
                        <dd><s aria-label={`${ui.standard} ${money(price.total)}`}>{money(price.total)}</s> <strong>{money(price.final)}</strong></dd>
                      </div>
                    )
                  })}
                </dl>
                <div className="route-card-actions">
                  <button type="button" className="route-card-choose" aria-pressed={isChosen} data-analytics-cta="route_card" data-analytics-minutes={plan.minutes} onClick={() => onChoose(plan.minutes)}>
                    {isChosen ? <>{ui.choose} <span aria-hidden="true">✓</span> <small>{ui.chosen}</small></> : <>{ui.choose} <span aria-hidden="true">→</span></>}
                  </button>
                  <button type="button" className="route-card-map" onClick={() => onShowMap(plan.minutes)}>{ui.viewMap}<span aria-hidden="true"> ↓</span></button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="route-cards-note">{ui.cardsNote(coupon)}</p>
    </>
  )
}

export default function RouteExplorer({ trip, updateTrip, onPlan }) {
  const { lang } = useLanguage()
  const copy = EXPERIENCE_COPY[lang].route
  const ui = UI[lang]
  const plans = getTourPlans(lang)
  // Browsing a tab only changes the map. The booking calculator keeps its own
  // duration until the guest presses the route button below.
  const [viewMinutes, setViewMinutes] = useState(trip.minutes)
  useEffect(() => { setViewMinutes(trip.minutes) }, [trip.minutes])
  const plan = plans.find(item => item.minutes === viewMinutes) || plans[1]
  const itinerary = ATLAS_ITINERARIES[plan.minutes] || ATLAS_ITINERARIES[90]
  const [selectedId, setSelectedId] = useState(itinerary.order[0])
  const tabs = useRef([])
  // Marks the card the guest picked here (not the calculator default).
  const [chosenMinutes, setChosenMinutes] = useState(null)
  useEffect(() => { setSelectedId(itinerary.order[0]) }, [plan.minutes])
  const stops = itinerary.order.map(id => PLACES.find(place => place.id === id))
  const others = MAP_PLACES.filter(place => !itinerary.order.includes(place.id))
  const selected = PLACES.find(place => place.id === selectedId)
  const offRoute = selected && !itinerary.order.includes(selected.id)
  const metres = itinerary.legs.reduce((sum, leg) => sum + leg.meters, 0)

  function selectDuration(index) { setViewMinutes(plans[index].minutes) }
  function keySelect(event, index) {
    const last = plans.length - 1
    const next = event.key === 'ArrowRight' ? (index + 1) % plans.length : event.key === 'ArrowLeft' ? (index + last) % plans.length : event.key === 'Home' ? 0 : event.key === 'End' ? last : null
    if (next === null) return
    event.preventDefault()
    selectDuration(next)
    tabs.current[next]?.focus()
  }
  function choose(minutes) {
    setChosenMinutes(minutes)
    updateTrip({ minutes })
    onPlan()
  }
  function showMap(minutes) {
    setViewMinutes(minutes)
    requestAnimationFrame(() => document.getElementById('route-map-title')?.scrollIntoView({ block: 'start' }))
  }
  function toggle(id) { setSelectedId(previous => previous === id ? null : id) }

  return (
    <section id="routes" className="route-section section-space route-atlas" aria-labelledby="route-title">
      <div className="page-width">
        <header className="section-heading">
          <p className="eyebrow">{SITE_COPY[lang].sections.routes}</p>
          <h2 id="route-title">{copy.title.map(line => <span key={line}>{line}</span>)}</h2>
          <p className="body-copy">{ui.cardsIntro}</p>
        </header>
        <RouteCards plans={plans} lang={lang} chosen={chosenMinutes && trip.minutes} onChoose={choose} onShowMap={showMap} />
        <h3 className="route-map-title" id="route-map-title">{ui.mapTitle}</h3>
        <div className="route-tabs" role="tablist" aria-label={copy.label}>
          {plans.map((item, index) => <button key={item.minutes} type="button" role="tab" id={`route-tab-${item.minutes}`} ref={el => { tabs.current[index] = el }} aria-selected={item.minutes === plan.minutes} aria-controls="route-panel" tabIndex={item.minutes === plan.minutes ? 0 : -1} onClick={() => selectDuration(index)} onKeyDown={event => keySelect(event, index)}>
            <span className="route-tab-number">{item.minutes}</span><span>{lang === 'zh' ? '分鐘' : 'min'}・{item.title}</span>
          </button>)}
        </div>
        <div id="route-panel" role="tabpanel" aria-labelledby={`route-tab-${plan.minutes}`} className="route-layout">
          <div className="route-map-column">
            <TownMap lang={lang} itinerary={itinerary} selectedId={selectedId} onSelect={id => setSelectedId(id)} />
          </div>
          <div className="route-side">
            <p className="route-plan-name">{plan.minutes} {lang === 'zh' ? '分鐘' : 'min'}・{plan.title}</p>
            <p className="route-summary">{ui.overview[plan.minutes]}</p>
            <p className="route-total">{ui.total((metres / 1000).toFixed(1), Math.round(metres / 10) * 10)}</p>
            <p className="route-hopoff">{plan.route ? <><strong>{ui.hopOff}</strong>{plan.route.hopOff.join(lang === 'zh' ? '、' : ', ')}</> : ui.hopOffDefault}</p>
            <p className="route-easy">{ui.easy}</p>
            {offRoute && <article className="route-offroute" aria-live="polite">
              <p className="route-offroute-label">{ui.outside}</p>
              <h3>{selected[lang].name}</h3>
              <Story place={selected} lang={lang} />
            </article>}
            <ol className="route-stops">
              {stops.map((place, index) => {
                const leg = itinerary.legs[index - 1]
                const open = selectedId === place.id
                const story = ATLAS_STORIES[place.id]
                return <li key={place.id} className={open ? 'is-open' : ''}>
                  {leg && <p className="route-walk">{ui.walk(Math.round(leg.meters / 10) * 10)}</p>}
                  <div className="route-stop">
                    <button type="button" className="route-stop-head" aria-expanded={open} aria-controls={`route-stop-${index}`} onClick={() => toggle(place.id)}>
                      <span className="route-stop-number" aria-hidden="true">{index + 1}</span>
                      <span className="route-stop-text"><strong>{place[lang].name}</strong><small>{story?.[lang].highlight || place[lang].detail}</small></span>
                      {!open && <Visual place={place} lang={lang} />}
                    </button>
                    {open && <div id={`route-stop-${index}`}><Story place={place} lang={lang} /></div>}
                  </div>
                </li>
              })}
            </ol>
            <div className="route-others">
              <span>{ui.others}</span>
              {others.map(place => <button type="button" key={place.id} aria-pressed={selectedId === place.id} onClick={() => setSelectedId(place.id)}>{place[lang].short}</button>)}
              <a href={placesPath(lang)}>{ui.all}<span aria-hidden="true"> →</span></a>
            </div>
            <button className="route-cta" type="button" onClick={() => { updateTrip({ minutes: plan.minutes }); onPlan() }}><span>{ui.cta(plan.minutes)}</span><span aria-hidden="true">→</span></button>
            <p className="route-cta-sub">{ui.ctaSub}</p>
            <p className="route-note">{ui.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
