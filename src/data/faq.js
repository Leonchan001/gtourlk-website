import { TOUR_PRICING as price } from './tours'
import { BUSINESS } from './business'

export function getFaqs(lang) {
  if (lang === 'en')
    return [
      {
        q: 'How much does a tour cost?',
        a: `${price.minimumMinutes}-minute minimum; choose 60, 90 or 150 minutes. For 1–2 guests: NT$${price.oneToTwoHourly} per vehicle per hour. For 3 or more: NT$${price.threePlusHourlyPerPerson} per guest per hour, including groups using multiple vehicles. Add our official LINE account and book through LINE for 5% off. Private charters, companies and schools can ask for a tailored quote. Payment: cash or bank transfer. Bank details are provided after confirmation. For group or private charter bookings, we will check with you separately whether a deposit is needed; other bookings need no advance payment.`,
      },
      {
        q: 'Is this a Lukang trishaw tour?',
        a: `Many visitors search for Lukang trishaw (pedicab) tours. GtourLK uses four-wheel electric vehicles instead: a local guide still takes you through Lukang's temples, heritage sites and lanes, and drives and rides with your group. Vehicles have seat belts and rain covers and carry up to ${price.guestsPerVehicle} passengers, not counting the driver. Every tour is private; see the question above for fees.`,
      },
      {
        q: 'Does the tour fee include admission tickets?',
        a: 'No. The tour fee covers your guide and vehicle. Admission, shopping and meals are paid by guests. The 150-minute tour includes a visit to the Folk Arts Museum: admission is NT$70 per person when you arrive on a GtourLK tour (NT$130 full price on your own), paid at the door.',
      },
      {
        q: 'How many guests can ride?',
        a: `Up to ${price.guestsPerVehicle} passengers per four-wheel electric vehicle, not counting the driver. Six or more guests use additional vehicles, still priced by total guest count. Your guide also drives and rides with your group.`,
      },
      {
        q: 'Can the tour run in the rain?',
        a: 'Light rain is fine; seat belts and rain covers are provided. For heavy rain, typhoons or unsafe driving conditions, we contact you to discuss rescheduling. Safety comes first.',
      },
      {
        q: 'Is it suitable for older guests or wheelchairs?',
        a: 'We can reduce walking when needed. A foldable wheelchair can be stored on board. Please tell us about limited mobility, wheelchairs or other boarding needs when booking so we can confirm a suitable arrangement.',
      },
      {
        q: 'Are the routes fixed?',
        a: 'Not rigidly. The 90 and 150-minute tours follow a GtourLK standard route (see each tour page), and the 60-minute tour uses suggested sights. These are starting points, not fixed packages. Your priorities come first; meeting points, traffic, queues and time at each sight shape the route. Stops count toward tour time. Extensions require guide availability and confirmation of the proportional extra fee before continuing.',
      },
      {
        q: 'How far in advance should I book?',
        a: 'You can book ahead or on the day, subject to availability. For same-day tours, message us on LINE or call and we confirm whether a vehicle and guide are free. There are no fixed departures; we confirm the departure time with you.',
      },
      {
        q: 'Is the tour in English?',
        a: 'We have an English-speaking guide. Please mention that you need an English tour when you book, so we can arrange that guide for you.',
      },
      {
        q: 'Will we share the vehicle with other travellers?',
        a: 'No. Every tour is private to your group; we never combine bookings. Groups of six or more use more than one vehicle.',
      },
      {
        q: 'How are children charged?',
        a: `One child under 3 rides free per vehicle; children aged 3–6 pay half the per-guest rate (NT$${price.threePlusHourlyPerPerson * price.childRate} per child per hour). Each vehicle still costs at least NT$${price.oneToTwoHourly} per hour, so for small groups the price is often the vehicle minimum. Enter children by age group in the booking form and the estimate shows the calculation.`,
      },
      {
        q: 'Do you offer local pick-ups and rides without a tour?',
        a: 'Yes. We offer local pick-ups and rides around Lukang, including rides to doctor’s appointments and follow-up visits, as well as regular, long-term rides at fixed times. Call for last-minute availability. Arrangements and fees depend on the time, pick-up and drop-off locations, and vehicle availability and condition. Ask on official LINE for a separate quote; the 60, 90 and 150-minute tour calculator does not apply to transport-only rides.',
      },
      {
        q: 'Where do we meet, and where can I park?',
        a: `Tell us your preferred pick-up and drop-off points. Your guide confirms the meeting time and place. You can find us at ${BUSINESS.address.en}; contact us before arriving. On weekdays, consider Lukang Ecological Park Car Park; on weekends, consider the pay-per-entry car parks near Lucao Road. Fees and availability follow on-site notices.`,
        links: parkingLinks(lang),
      },
    ]
  return [
    {
      q: '費用怎麼收？',
      a: `${price.minimumMinutes} 分鐘起訂，可選 60、90、150 分鐘。1–2 人為 NT$${price.oneToTwoHourly}／車／小時；3 人以上為 NT$${price.threePlusHourlyPerPerson}／人／小時，多車仍依總人數計費。加入官方 LINE 好友並透過 LINE 預約，享導覽費 95 折。包車、企業或學校團體可洽詢專案報價。付款方式：現金或銀行轉帳；匯款資訊於確認後提供。團體或包車預約，我們會另外和你確認是否需要訂金；其他預約不用先付。`,
    },
    {
      q: '鹿港三輪車導覽和導鹿四輪車有什麼不同？',
      a: `很多人用「鹿港三輪車」找老街導覽。導鹿用的是四輪電動導覽車：一樣由在地導覽員帶你走訪鹿港古蹟、廟宇與巷弄，導覽員兼任司機、全程同車講解。車上有安全帶與遮雨設備，每車最多 ${price.guestsPerVehicle} 位乘客（不含司機），每一趟都是私人包車、不併車；費用見上一題。`,
    },
    {
      q: '導覽費包含門票嗎？',
      a: '不包含。導覽費是導覽員與車輛的費用；門票、購物與用餐由旅客自付。150 分鐘行程會進入民俗文物館參觀：搭導鹿導覽車入館門票為 NT$70／人（自行前往為全票 NT$130），由旅客現場購買。',
    },
    {
      q: '一台車可以坐幾個人？',
      a: `每台四輪電動導覽車最多搭乘 ${price.guestsPerVehicle} 位乘客（不含司機）；6 人以上安排多台車，仍依總人數計費。導覽員兼任司機，全程與旅客同車。`,
    },
    {
      q: '下雨天可以出發嗎？',
      a: '車上備有安全帶及遮雨設備，輕雨仍可出行。若遇大雨、颱風或不適合行車的天候，我們會提前聯繫協商改期，旅客安全第一。',
    },
    {
      q: '長輩或輪椅適合嗎？',
      a: '可以依需求減少步行，折疊式輪椅可收納上車。若有輪椅、行動不便者或其他乘車需求，請在預約時先告知，由我們確認合適的乘車安排。',
    },
    {
      q: '路線固定嗎？可以延長嗎？',
      a: '90、150 分鐘有導鹿的標準路線（見各路線頁），60 分鐘依參考景點安排；這些都是起點，不是不能改的套裝行程。必去地點優先，其餘依上下車位置、路況、排隊與停留時間調整。停留皆計入導覽時間；若希望延長，需先由導覽員確認後續時段與按相同比例計算的加價金額，再繼續行程。',
    },
    {
      q: '需要提前多久預約？',
      a: '可提前預約，也可當天預約（依當天空車確認）。當天想出發，請用 LINE 或電話詢問，我們確認有空車與導覽員就能安排。沒有固定班次，出發時間由雙方確認。',
    },
    {
      q: '有英文導覽嗎？',
      a: '有，我們有一位英文導覽員。需要英文導覽，請在預約時告知，我們會為你安排。',
    },
    {
      q: '會和其他旅客併車嗎？',
      a: '不會。每一趟都是你們這一組的私人導覽，不併車；6 人以上安排多台車。',
    },
    {
      q: '小孩怎麼收費？',
      a: `3 歲以下兒童免費（每車限 1 位），3–6 歲兒童半價（每人每小時 NT$${price.threePlusHourlyPerPerson * price.childRate}）；每車每小時最低 NT$${price.oneToTwoHourly}，人數少時通常以每車最低價計算。在預約表單依年齡填入兒童人數，試算會列出算式。`,
    },
    {
      q: '有提供一般接送嗎？',
      a: '有，鹿港在地接送（包含看醫生、回診接送）、固定時段與長期接送皆可洽詢，臨時需求也歡迎來電詢問空檔。實際是否可安排與費用依時間、上下車地點及車況確認。請透過官方 LINE 個別詢價；單純接送不適用 60／90／150 分鐘導覽試算器。',
    },
    {
      q: '去哪裡上車？開車可以停哪裡？',
      a: `預約時告訴我們希望的上下車地點，由導覽員確認集合時間與位置。店面位於${BUSINESS.address.zh}，請先聯繫確認。平日可參考鹿港生態公園停車場；假日可參考鹿草路周邊計次停車場。費用、開放狀況與車位以現場公告為準。`,
      links: parkingLinks(lang),
    },
  ]
}

function parkingLinks(lang) {
  return [
    {
      label: lang === 'en' ? 'Ecological Park Car Park' : '鹿港生態公園停車場',
      href: 'https://maps.app.goo.gl/uJGCK9J4ChXUjpac6?g_st=ipc',
    },
    {
      label: lang === 'en' ? 'Lucao Road car park ①' : '鹿草路停車場 ①',
      href: 'https://maps.app.goo.gl/fwrffz76TUuaJ8k27?g_st=il',
    },
    {
      label: lang === 'en' ? 'Lucao Road car park ②' : '鹿草路停車場 ②',
      href: 'https://maps.app.goo.gl/DNX4gSzyz7e6JAty6?g_st=il',
    },
  ]
}
