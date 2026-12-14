export const BUSINESS = {
  name: '導鹿 GtourLK',
  address: {
    zh: '彰化縣鹿港鎮永寧街 236 號',
    en: 'No. 236, Yongning St., Lukang Township, Changhua County, Taiwan',
  },
  mapsUrl: 'https://maps.app.goo.gl/Ej2KZiMvKAzaCCxe7',
  reviewRating: '5.0',
  reviewCount: 276,
  // Updated weekly by scripts/sync-google-rating.mjs (Google Places API).
  reviewsAsOf: '2026-12',
  googleCid: '12797714118618682370',
  googlePlaceId: 'ChIJUwmJPZNFaTQRApREiS-dmrE',
  // Registered business (Ministry of Economic Affairs commercial registry).
  legalName: { zh: '導鹿企業社', en: 'GtourLK Enterprise (導鹿企業社)' },
  taxId: '80127949',
  lineId: '@lk167',
  lineUrl: 'https://line.me/R/ti/p/@lk167',
  // Opens a chat with the official account and prefills the message box.
  lineMessageBase: 'https://line.me/R/oaMessage/@lk167/',
  googleReviewsUrl:
    'https://www.google.com/search?q=%E5%B0%8E%E9%B9%BF&si=APenkKm7iecQ4G6P-TsbSMFKIQtv3EFIqRAFw-i8uEbk55Z-_4VIyVstdjrYJ2nmzpvUvQgPKsuO58_cMHDtn2h0SErbUNni7cM43gVwfHNzp_rUIoLlhdGIV0P3fu6ExxbAtlsYqC9dZfrcxCPyILu5j9llu9cf45D0LNoVTb7WdAqFkwys5dw%3D',
  phones: [
    { label: '預約專線', tel: '+886927013167', display: '0927-013-167', displayEn: '+886-927-013-167' },
    { label: '預約專線（備用）', tel: '+886927291828', display: '0927-291-828', displayEn: '+886-927-291-828' },
    { label: '店面市話', tel: '+88647740142', display: '(04) 7740-142', displayEn: '+886-4-7740-142' },
  ],
}

// LINE URL scheme: https://line.me/R/oaMessage/{LINE ID}/?{URL-encoded text}
export function lineMessageUrl(text) {
  return `${BUSINESS.lineMessageBase}?${encodeURIComponent(text)}`
}

// Visitors from abroad need the country code to dial.
export function phoneText(phone, lang) {
  return lang === 'en' ? phone.displayEn : phone.display
}
