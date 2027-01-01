// Static sight and route pages: build-time HTML only, no client JavaScript.
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { BUSINESS, lineMessageUrl, phoneText } from '../data/business.js'
import { SITE_COPY } from '../data/siteCopy.js'
import { getTourPlans } from '../data/tours.js'
import {
  BUSINESS_ID,
  PAGE_COPY,
  PLACES,
  absolute,
  calcPath,
  homePath,
  nearbyPlaces,
  placeById,
  placePath,
  placesPath,
  tourPath,
  tourPhoto,
  tourPrices,
  tourStops,
  toursIncluding,
} from '../data/pages.js'
import { PLACE_GUIDES } from '../data/placeGuides.js'
import { creditText } from '../data/atlasPhotos.js'
import { estimateTour, money } from '../data/booking.js'
import { SPECULATION_RULES, LANDING_GA_PATH, landingAnalytics } from '../pagePerf.js'

const other = (lang) => (lang === 'en' ? 'zh' : 'en')
const json = (data) => JSON.stringify(data).replaceAll('<', '\\u003c')

const HERO_SIZES = '(min-width: 900px) 56vw, 100vw'
const CARD_SIZES = '(min-width: 900px) 30vw, 100vw'

// Lets the browser start the LCP photo before it parses the body and the fonts.
function PreloadPhoto({ preload }) {
  const photo = preload?.photo
  if (!photo) return null
  if (!photo.sources) return <link rel="preload" as="image" href={photo.src} fetchpriority="high" />
  return <link rel="preload" as="image" type="image/avif" imageSrcSet={photo.sources.avif} imageSizes={preload.sizes} fetchpriority="high" />
}

function Picture({ photo, lang, priority, eager, sizes = HERO_SIZES }) {
  if (!photo) return null
  return (
    <picture className="lp-photo">
      {photo.sources && (
        <>
          <source type="image/avif" srcSet={photo.sources.avif} sizes={sizes} />
          <source type="image/webp" srcSet={photo.sources.webp} sizes={sizes} />
        </>
      )}
      <img
        src={photo.src}
        alt={photo.alt[lang]}
        width={photo.width}
        height={photo.height}
        style={{ objectPosition: photo.position || 'center' }}
        loading={priority || eager ? 'eager' : 'lazy'}
        fetchpriority={priority ? 'high' : undefined}
        decoding="async"
      />
    </picture>
  )
}

function Credit({ photo, lang }) {
  const credit = photo?.credit
  if (!credit) return null
  const copy = PAGE_COPY[lang]
  if (credit.text)
    return (
      <figcaption>
        <a href={credit.source} target="_blank" rel="noreferrer">
          {credit.text[lang]}
        </a>
      </figcaption>
    )
  return (
    <figcaption>
      {copy.photo}
      <a href={credit.source} target="_blank" rel="noreferrer">
        {creditText(credit.author, lang)}
      </a>
      {' · '}
      {copy.license}
      <a href={credit.licenseUrl} target="_blank" rel="noreferrer">
        {creditText(credit.license, lang)}
      </a>
    </figcaption>
  )
}

function Header({ lang, alternate }) {
  const copy = PAGE_COPY[lang]
  return (
    <header className="lp-header">
      <div className="page-width lp-header-inner">
        <a className="lp-brand" href={homePath(lang)}>
          <img src="/media/logo-header.webp" width="34" height="40" alt="" />
          <span>
            GtourLK<small lang="zh-Hant">導 鹿</small>
          </span>
        </a>
        <nav aria-label={copy.home}>
          <a className="lp-nav-places" href={placesPath(lang)}>{copy.places}</a>
          <a href={`${homePath(lang)}#routes`}>{copy.routes}</a>
          <a href={alternate} lang={copy.switchLang} hrefLang={copy.switchLang}>
            {copy.switchLabel}
          </a>
          <a className="lp-book" href={lineMessageUrl(copy.lineHello)} target="_blank" rel="noreferrer">
            {copy.book} <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
    </header>
  )
}

function Breadcrumbs({ lang, trail }) {
  return (
    <nav className="lp-breadcrumb" aria-label={PAGE_COPY[lang].breadcrumb}>
      <ol>
        {trail.map(([name, path], i) => (
          <li key={path}>
            {i < trail.length - 1 ? <a href={path}>{name}</a> : <span aria-current="page">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

function CalcButton({ lang, minutes, location }) {
  return (
    <a className="button" href={calcPath(lang, minutes)} data-analytics-cta={location} data-analytics-minutes={minutes}>
      {PAGE_COPY[lang].calc(minutes)} <span aria-hidden="true">→</span>
    </a>
  )
}

function Cta({ lang, title, lineText, showPrice = true, minutes }) {
  const copy = PAGE_COPY[lang]
  const phone = BUSINESS.phones[0]
  return (
    <section className="lp-cta">
      <h2>{title}</h2>
      <p>{copy.ctaBody}</p>
      {showPrice && <p className="lp-cta-price">{copy.priceFrom}</p>}
      <p className="lp-cta-note">{copy.lineDiscount}</p>
      <div className="lp-actions">
        {minutes && <CalcButton lang={lang} minutes={minutes} location="tour_page_cta" />}
        <a className={minutes ? 'button button-outline' : 'button'} href={lineMessageUrl(lineText || copy.lineHello)} target="_blank" rel="noreferrer">
          {copy.book} <span aria-hidden="true">↗</span>
        </a>
        <a className="lp-text-link" href={`tel:${phone.tel}`}>
          {phoneText(phone, lang)}
        </a>
        <a className="lp-text-link" href={`${homePath(lang)}#contact`}>
          {copy.plan} <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  )
}

function Footer({ lang, year }) {
  const copy = PAGE_COPY[lang]
  return (
    <footer className="lp-footer">
      <div className="page-width lp-footer-inner">
        <div>
          <a className="lp-footer-brand" href={homePath(lang)}>GtourLK</a>
          <p>{copy.footerNote}</p>
        </div>
        <nav aria-label={copy.routes}>
          {getTourPlans(lang).map((plan) => (
            <a key={plan.minutes} href={tourPath(lang, plan.minutes)}>
              {copy.tourHeading(plan)}
            </a>
          ))}
          <a href={placesPath(lang)}>{copy.allPlaces}</a>
        </nav>
        <div>
          <p>{BUSINESS.address[lang]}</p>
          <a href={BUSINESS.lineUrl} target="_blank" rel="noreferrer">
            LINE / {BUSINESS.lineId} ↗
          </a>
          {BUSINESS.phones.map((phone, i) => (
            <a key={phone.tel} href={`tel:${phone.tel}`}>
              {SITE_COPY[lang].header.phoneLabels[i]}・{phoneText(phone, lang)}
            </a>
          ))}
        </div>
      </div>
      <p className="page-width lp-copyright">
        © {year} {BUSINESS.name}. All rights reserved.
        {' · '}
        {BUSINESS.legalName[lang]}・{lang === 'zh' ? '統一編號' : 'Tax ID'} {BUSINESS.taxId}
      </p>
    </footer>
  )
}

function breadcrumbSchema(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absolute(path),
    })),
  }
}

const provider = (lang) => ({
  '@type': 'LocalBusiness',
  '@id': BUSINESS_ID,
  name: lang === 'en' ? 'GtourLK' : '導鹿 GtourLK',
  url: absolute(homePath(lang)),
  telephone: BUSINESS.phones[0].tel,
})


const PLACE_FAQS = {
  鹿港天后宮: {
    zh: [
      ['鹿港天后宮怎麼去？', '天后宮在鹿港老街核心，導鹿導覽車會停靠並下車導覽；自行前往可從中山路老街步行進入。'],
      ['天后宮建議停留多久？', '參拜加看建築細節約 20–30 分鐘，90 分鐘以上路線通常會安排下車停留。'],
      ['導覽會在天后宮下車嗎？', '會。天后宮是標準路線的下車導覽點，導覽員會陪同入內解說媽祖信仰與廟宇工藝。'],
    ],
    en: [
      ['How do I get to Lukang Tianhou Temple?', 'It sits at the heart of the old street. GtourLK tours stop here and the guide walks in with you; on foot, enter from Zhongshan Road.'],
      ['How long should I spend at Tianhou Temple?', 'About 20–30 minutes for worship and the architecture; 90-minute and longer tours normally stop here.'],
      ['Does the tour stop at Tianhou Temple?', 'Yes. It is a hop-off stop on the standard route, with the guide explaining Mazu worship and temple craft inside.'],
    ],
  },
  鹿港龍山寺: {
    zh: [
      ['鹿港龍山寺怎麼去？', '龍山寺在鹿港南側金門巷，離老街步行約 10 分鐘；導鹿 90 分鐘以上路線會停靠下車導覽。'],
      ['龍山寺建議停留多久？', '看藻井、戲台與石雕約 20–30 分鐘，是鹿港建築工藝最值得慢慢看的一站。'],
      ['導覽會在龍山寺下車嗎？', '90 與 150 分鐘路線會下車導覽；60 分鐘路線視時間可能改在車上解說。'],
    ],
    en: [
      ['How do I get to Lukang Longshan Temple?', 'It is on Jinmen Lane south of the old street, about a 10-minute walk; GtourLK 90-minute and longer tours stop here.'],
      ['How long should I spend at Longshan Temple?', 'About 20–30 minutes for the caisson ceiling, stage and stone carving — the finest temple craftsmanship in Lukang.'],
      ['Does the tour stop at Longshan Temple?', 'The 90- and 150-minute routes hop off here; on the 60-minute route it may be explained from the vehicle if time is short.'],
    ],
  },
  九曲巷: {
    zh: [
      ['九曲巷怎麼去？', '九曲巷在金盛巷一帶，入口靠近老街；導覽車停靠附近後由導覽員帶著步行走完彎巷。'],
      ['九曲巷建議停留多久？', '走完巷弄加拍照約 10–15 分鐘，常與十宜樓、意樓排在同一段步行導覽。'],
      ['導覽會帶走九曲巷嗎？', '會。九曲巷是步行導覽段，導覽員會解說防風、風水與巷弄裡的老屋故事。'],
    ],
    en: [
      ['How do I get to Nine-Turns Lane?', 'It is around Jinsheng Lane near the old street; the vehicle parks nearby and the guide walks the bends with you.'],
      ['How long should I spend in Nine-Turns Lane?', 'About 10–15 minutes to walk and photograph it, usually paired with Shiyi Lou and Yi Lou on the same walking stretch.'],
      ['Does the guide walk Nine-Turns Lane with us?', 'Yes. It is a walking segment; the guide explains the wind-breaking bends, feng shui and the old houses along the lane.'],
    ],
  },
}

function placeView(lang, id) {
  const place = placeById(id)
  const guide = PLACE_GUIDES[id]
  const p = place[lang]
  const copy = PAGE_COPY[lang]
  const trail = [
    [copy.home, homePath(lang)],
    [copy.places, placesPath(lang)],
    [p.name, placePath(lang, id)],
  ]
  const tours = toursIncluding(id, lang)
  const [longitude, latitude] = place.coordinates
  const schema = [
    {
      '@type': 'TouristAttraction',
      '@id': `${absolute(placePath('zh', id))}#place`,
      name: p.name,
      alternateName: place[other(lang)].name,
      description: p.story || p.detail,
      url: absolute(placePath(lang, id)),
      ...(place.photo && { image: absolute(place.photo.src) }),
      geo: { '@type': 'GeoCoordinates', latitude, longitude },
      address: {
        '@type': 'PostalAddress',
        addressLocality: lang === 'en' ? 'Lukang Township' : '鹿港鎮',
        addressRegion: lang === 'en' ? 'Changhua County' : '彰化縣',
        addressCountry: 'TW',
      },
      ...(place.source && { sameAs: place.source }),
    },
    breadcrumbSchema(trail),
    ...(PLACE_FAQS[id]
      ? [
          {
            '@type': 'FAQPage',
            mainEntity: PLACE_FAQS[id][lang].map(([question, answer]) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          },
        ]
      : []),
  ]
  const body = (
    <>
      <Breadcrumbs lang={lang} trail={trail} />
      <article className="lp-hero">
        <div className="lp-hero-copy">
          <p className="eyebrow">{copy.places}</p>
          <h1>{p.name}</h1>
          {p.highlight && <p className="lp-lede">{p.highlight}</p>}
          <p className="body-copy">{p.detail}</p>
        </div>
        {place.photo && (
          <figure className="lp-hero-figure">
            <Picture photo={place.photo} lang={lang} priority />
            <Credit photo={place.photo} lang={lang} />
          </figure>
        )}
      </article>
      <div className="lp-columns">
        <section>
          <h2>{copy.story}</h2>
          <p className="body-copy">{p.story || p.detail}</p>
          {guide && (
            <>
              <h2>{copy.history}</h2>
              {guide[lang].history.map((text) => (
                <p className="body-copy" key={text}>{text}</p>
              ))}
              <h2>{copy.highlights}</h2>
              <dl className="lp-highlights">
                {guide[lang].highlights.map(([title, text]) => (
                  <div key={title}>
                    <dt>{title}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <h2>{copy.tips}</h2>
              {guide[lang].tips.map((text) => (
                <p className="body-copy" key={text}>{text}</p>
              ))}
            </>
          )}
          <p className="small-copy lp-sources">
            {copy.sources}
            {(guide?.sources || [{ url: place.source, name: copy.source }])
              .filter((source) => source.url)
              .map((source, i) => (
                <React.Fragment key={source.url}>
                  {i > 0 && '・'}
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.name[lang] || source.name}
                  </a>
                </React.Fragment>
              ))}
          </p>
        </section>
        <aside>
          {guide?.official && (
            <div className="lp-official">
              <h2>{copy.official}</h2>
              <p className="body-copy">{guide.official.note[lang]}</p>
              <a className="lp-text-link" href={guide.official.url} target="_blank" rel="noreferrer">
                {guide.official.label[lang]} <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}
          <h2>{copy.inTours}</h2>
          {tours.length ? (
            <ul className="lp-link-list">
              {tours.map((plan) => (
                <li key={plan.minutes}>
                  <a href={tourPath(lang, plan.minutes)}>
                    <strong>{copy.minutes(plan.minutes)}</strong>
                    <span>{plan.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="body-copy">{copy.notInTours}</p>
          )}
          <h2>{copy.nearby}</h2>
          <ul className="lp-link-list">
            {nearbyPlaces(id).map(({ place: near, meters }) => (
              <li key={near.id}>
                <a href={placePath(lang, near.id)}>
                  <strong>{near[lang].name}</strong>
                  <span>{copy.walk(meters)}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="small-copy lp-walk-note">{copy.walkNote}</p>
        </aside>
      </div>
      {PLACE_FAQS[id] && (
        <section className="lp-faq">
          <h2>{lang === 'en' ? 'Frequently asked questions' : '常見問題'}</h2>
          {PLACE_FAQS[id][lang].map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p className="body-copy">{answer}</p>
            </details>
          ))}
        </section>
      )}
      <Cta lang={lang} title={copy.ctaTitle(p.name)} lineText={copy.linePlace(p.name)} />
    </>
  )
  return {
    title: copy.placeTitle(p),
    description: copy.placeDescription(p),
    image: place.photo?.src,
    imageAlt: place.photo?.alt[lang],
    preload: { photo: place.photo, sizes: HERO_SIZES },
    alternates: { zh: placePath('zh', id), en: placePath('en', id) },
    schema,
    body,
  }
}

function tourView(lang, minutes) {
  const copy = PAGE_COPY[lang]
  const plan = getTourPlans(lang).find((t) => t.minutes === minutes)
  const stops = tourStops(minutes, lang)
  const prices = tourPrices(minutes)
  const photo = tourPhoto(plan)
  const heading = copy.tourHeading(plan)
  // Shorter tours compare themselves with the next length up.
  const plans = getTourPlans(lang)
  const next = plans[plans.indexOf(plan) + 1]
  const added = next
    ? tourStops(next.minutes, lang).filter((stop) => !stops.some((s) => s.id === stop.id))
    : []
  const trail = [
    [copy.home, homePath(lang)],
    [heading, tourPath(lang, minutes)],
  ]
  const schema = [
    {
      '@type': 'TouristTrip',
      '@id': `${absolute(tourPath('zh', minutes))}#trip`,
      name: heading,
      description: `${plan.tagline} ${copy.note}`,
      url: absolute(tourPath(lang, minutes)),
      ...(photo && { image: absolute(photo.src) }),
      touristType: plan.fit,
      provider: provider(lang),
      itinerary: {
        '@type': 'ItemList',
        itemListElement: stops.map((stop, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: stop.place
            ? {
                '@type': 'TouristAttraction',
                '@id': `${absolute(placePath('zh', stop.id))}#place`,
                name: stop.place[lang].name,
                url: absolute(placePath(lang, stop.id)),
              }
            : { '@type': 'Place', name: stop.label },
        })),
      },
      offers: [
        {
          '@type': 'Offer',
          name: copy.pair(prices.pair),
          price: String(prices.pair),
          priceCurrency: 'TWD',
          availability: 'https://schema.org/InStock',
          priceValidUntil: '2027-12-31',
          url: absolute(tourPath(lang, minutes)),
        },
        {
          '@type': 'Offer',
          name: copy.perPerson(prices.perPerson),
          price: String(prices.perPerson),
          priceCurrency: 'TWD',
          availability: 'https://schema.org/InStock',
          priceValidUntil: '2027-12-31',
          url: absolute(tourPath(lang, minutes)),
        },
      ],
    },
    breadcrumbSchema(trail),
  ]
  const body = (
    <>
      <Breadcrumbs lang={lang} trail={trail} />
      <article className="lp-hero">
        <div className="lp-hero-copy">
          <p className="eyebrow">
            {plan.no} · {plan.durationLabel}
          </p>
          <h1>{heading}</h1>
          <p className="lp-lede">{plan.tagline}</p>
          <p className="body-copy">
            {copy.fit}
            {plan.fit}
          </p>
          <ul className="lp-hero-prices">
            {[2, 5].map((people) => (
              <li key={people}>
                <span>{lang === 'en' ? `${people} guests` : `${people} 人`}</span>
                <strong>{money(estimateTour(people, minutes).linePrice)}</strong>
              </li>
            ))}
          </ul>
          <div className="lp-actions lp-hero-actions">
            <CalcButton lang={lang} minutes={minutes} location="tour_page_hero" />
          </div>
          <p className="small-copy">{copy.calcNote}</p>
        </div>
        {photo && (
          <figure className="lp-hero-figure">
            <Picture photo={photo} lang={lang} priority />
          </figure>
        )}
      </article>
      <div className="lp-columns">
        <section>
          <h2>{copy.tourStops}</h2>
          <ol className="lp-stops">
            {stops.map((stop) => (
              <li key={stop.id}>
                {stop.place ? (
                  <a href={placePath(lang, stop.id)} className={stop.place.photo ? 'lp-stop-with-photo' : undefined}>
                    {stop.place.photo && <Picture photo={stop.place.photo} lang={lang} sizes="96px" />}
                    <strong>{stop.place[lang].name}</strong>
                    <span>{stop.place[lang].highlight || stop.place[lang].detail}</span>
                  </a>
                ) : (
                  <div>
                    <strong>{stop.label}</strong>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <p className="small-copy">{copy.note}</p>
          {plan.suits && (
            <>
              <h2>{copy.suits}</h2>
              <ul className="lp-suits">
                {plan.suits.map((text) => (
                  <li key={text} className="body-copy">{text}</li>
                ))}
              </ul>
            </>
          )}
          {next && (
            <section className="lp-compare" aria-labelledby="lp-compare-title">
              <h2 id="lp-compare-title">{copy.compareTitle(minutes, next.minutes)}</h2>
              <p className="body-copy">
                <strong>{copy.compareSame()}</strong>
                {stops.map((stop) => stop.place?.[lang].name || stop.label).join(lang === 'en' ? ', ' : '、')}
              </p>
              <p className="body-copy">
                <strong>{copy.compareMore(next.minutes)}</strong>
                {added.map((stop) => stop.place?.[lang].name || stop.label).join(lang === 'en' ? ', ' : '、')}
              </p>
              <p className="body-copy">
                {copy.comparePrice(next.minutes, estimateTour(2, next.minutes).linePrice, estimateTour(5, next.minutes).linePrice)}
              </p>
              <a className="lp-text-link" href={tourPath(lang, next.minutes)}>
                {copy.compareLink(next.minutes)} <span aria-hidden="true">→</span>
              </a>
            </section>
          )}
          {plan.route && (
            <>
              <h2>{copy.tourRoute}</h2>
              <p className="body-copy">{plan.route.path.join(' → ')}</p>
              <p className="body-copy">
                <strong>{copy.tourHopOff}</strong>
                {plan.route.hopOff.join(lang === 'en' ? ', ' : '、')}
              </p>
              <ul className="lp-route-notes">
                {plan.route.notes.map((note) => (
                  <li key={note} className="small-copy">{note}</li>
                ))}
              </ul>
              <p className="small-copy">{copy.tourRouteNote}</p>
            </>
          )}
        </section>
        <aside>
          <h2>{copy.price}</h2>
          <ul className="lp-price">
            <li>{copy.pair(prices.pair)}</li>
            <li>{copy.perPerson(prices.perPerson)}</li>
          </ul>
          <p className="small-copy">{copy.lineDiscount}</p>
          <h2>{copy.otherTours}</h2>
          <ul className="lp-link-list">
            {getTourPlans(lang)
              .filter((t) => t.minutes !== minutes)
              .map((t) => (
                <li key={t.minutes}>
                  <a href={tourPath(lang, t.minutes)}>
                    <strong>{copy.minutes(t.minutes)}</strong>
                    <span>{t.title}</span>
                  </a>
                </li>
              ))}
          </ul>
        </aside>
      </div>
      <Cta lang={lang} title={copy.bookTour} lineText={copy.lineTour(plan)} showPrice={false} minutes={minutes} />
    </>
  )
  return {
    title: copy.tourTitle(plan),
    description: copy.tourDescription(
      plan,
      stops.map((s) => s.place?.[lang].name || s.label),
    ),
    image: plan.photo,
    imageAlt: photo?.alt[lang],
    preload: { photo, sizes: HERO_SIZES },
    alternates: { zh: tourPath('zh', minutes), en: tourPath('en', minutes) },
    schema,
    body,
  }
}

function placesView(lang) {
  const copy = PAGE_COPY[lang]
  const trail = [
    [copy.home, homePath(lang)],
    [copy.places, placesPath(lang)],
  ]
  // The first cards sit in the first screen, so they load eagerly (the first one is the LCP).
  const group = (title, places, firstGroup) => (
    <section className="lp-group">
      <h2>{title}</h2>
      <ul className="lp-cards">
        {places.map((place, index) => (
          <li key={place.id}>
            <a href={placePath(lang, place.id)}>
              <Picture photo={place.photo} lang={lang} priority={firstGroup && index === 0} eager={firstGroup && index < 3} sizes={CARD_SIZES} />
              <strong>{place[lang].name}</strong>
              <span>{place[lang].highlight || place[lang].detail}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
  const schema = [
    {
      '@type': 'ItemList',
      name: copy.placesHeading,
      itemListElement: PLACES.map((place, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absolute(placePath(lang, place.id)),
        name: place[lang].name,
      })),
    },
    breadcrumbSchema(trail),
  ]
  const body = (
    <>
      <Breadcrumbs lang={lang} trail={trail} />
      <div className="lp-intro">
        <h1>{copy.placesHeading}</h1>
        <p className="body-copy">{copy.placesIntro}</p>
      </div>
      {group(copy.featuredPlaces, PLACES.filter((p) => p.featured), true)}
      {group(copy.morePlaces, PLACES.filter((p) => !p.featured))}
      <Cta lang={lang} title={copy.ctaTitle(lang === 'en' ? 'Lukang' : '鹿港')} />
    </>
  )
  return {
    title: copy.placesTitle,
    description: copy.placesDescription,
    image: '/hero-main.jpg',
    preload: { photo: PLACES.find((p) => p.featured)?.photo, sizes: CARD_SIZES },
    alternates: { zh: placesPath('zh'), en: placesPath('en') },
    schema,
    body,
  }
}

export function renderLanding(page, { css, year }) {
  const { lang } = page
  const view =
    page.type === 'place'
      ? placeView(lang, page.id)
      : page.type === 'tour'
        ? tourView(lang, page.minutes)
        : placesView(lang)
  const copy = PAGE_COPY[lang]
  const url = absolute(page.path)
  const image = absolute(view.image || '/hero-main.jpg')
  const ld = { '@context': 'https://schema.org', '@graph': view.schema }
  const html = (
    <html lang={lang === 'en' ? 'en' : 'zh-Hant-TW'}>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{view.title}</title>
        <meta name="description" content={view.description} />
        <link rel="icon" type="image/png" href="/media/favicon.png" />
        <link rel="apple-touch-icon" href="/media/apple-touch-icon.png" />
        <link rel="canonical" href={url} />
        <link rel="alternate" hrefLang="zh-Hant" href={absolute(view.alternates.zh)} />
        <link rel="alternate" hrefLang="en" href={absolute(view.alternates.en)} />
        <link rel="alternate" hrefLang="x-default" href={absolute(view.alternates.zh)} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={view.title} />
        <meta property="og:description" content={view.description} />
        <meta property="og:image" content={image} />
        {view.imageAlt && <meta property="og:image:alt" content={view.imageAlt} />}
        <meta property="og:locale" content={lang === 'en' ? 'en_US' : 'zh_TW'} />
        <meta property="og:site_name" content={lang === 'en' ? 'GtourLK' : '導鹿 GtourLK'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={view.title} />
        <meta name="twitter:description" content={view.description} />
        <meta name="twitter:image" content={image} />
        <PreloadPhoto preload={view.preload} />
        <style dangerouslySetInnerHTML={{ __html: css.replaceAll('</style', '<\\/style') }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(ld) }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">{copy.skip}</a>
        <Header lang={lang} alternate={view.alternates[other(lang)]} />
        <main id="main-content" className="page-width lp-main">
          {view.body}
        </main>
        <Footer lang={lang} year={year} />
        {landingAnalytics() && <script src={LANDING_GA_PATH} defer />}
      </body>
    </html>
  )
  return `<!doctype html>${renderToStaticMarkup(html)}`
}
