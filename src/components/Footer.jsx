import { BUSINESS, phoneText } from '../data/business'
import { EXPERIENCE_COPY } from '../data/experienceCopy'
import { useLanguage } from '../i18n'
import { getTourPlans } from '../data/tours'
import { placesPath, tourPath } from '../data/pages'
export default function Footer() {
  const { lang, copy, clock } = useLanguage()
  return (
    <footer className="site-footer">
      <div className="page-width">
        <div className="footer-top">
          <div>
            <a href="#top" className="footer-brand">
              GtourLK
            </a>
            <p className="footer-intro">
              {lang === 'zh'
                ? '導鹿・一群熱愛鹿港的人，陪你穿過巷弄，讀懂這座老城。'
                : 'Local people, quiet lanes, and a town full of stories. See Lukang with GtourLK.'}
            </p>
            <div className="footer-links">
              {[
                [
                  'Facebook',
                  'https://www.facebook.com/p/%E5%B0%8E%E9%B9%BFgtourlk-%E9%B9%BF%E6%B8%AF%E4%B8%89%E8%BC%AA%E8%BB%8A%E8%A7%80%E5%85%89%E5%B0%8E%E8%A6%BD-61566567161745/',
                ],
                ['Instagram', 'https://www.instagram.com/gtourlk'],
                ['Threads', 'https://www.threads.net/@gtourlk'],
              ].map(([name, href]) => (
                <a href={href} key={name} target="_blank" rel="noreferrer">
                  {name} ↗
                </a>
              ))}
            </div>
          </div>
          <nav
            className="footer-nav"
            aria-label={lang === 'zh' ? '頁尾導覽' : 'Footer navigation'}
          >
            {copy.header.nav.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
            <a href="#about">{copy.header.about}</a>
            {getTourPlans(lang).map((plan) => (
              <a href={tourPath(lang, plan.minutes)} key={plan.minutes}>
                {lang === 'zh' ? `${plan.minutes} 分鐘路線` : `${plan.minutes}-minute route`}
              </a>
            ))}
            <a href={placesPath(lang)}>{lang === 'zh' ? '鹿港景點' : 'Lukang sights'}</a>
          </nav>
          <div className="footer-contact">
            <p>{BUSINESS.address[lang]}</p>
            <p>
              {EXPERIENCE_COPY[lang].booking.hours}
            </p>
            <a href={BUSINESS.lineUrl} target="_blank" rel="noreferrer">
              LINE / {BUSINESS.lineId} ↗
            </a>
            {BUSINESS.phones.map((phone, i) => (
              <a
                key={phone.tel}
                href={`tel:${phone.tel}`}
                className="footer-phone"
              >
                <small>{copy.header.phoneLabels[i]}</small>
                {phoneText(phone, lang)}
              </a>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date(clock).getFullYear()} {BUSINESS.name}. All rights
            reserved.
          </span>
          <span>
            {BUSINESS.legalName[lang]}・{lang === 'zh' ? '統一編號' : 'Tax ID'}{' '}
            {BUSINESS.taxId}
          </span>
          <span>{lang === 'zh' ? '台灣・彰化・鹿港' : 'LUKANG · CHANGHUA · TAIWAN'}</span>
          <a href="#top">{lang === 'zh' ? '回到頁首 ↑' : 'Back to top ↑'}</a>
        </div>
      </div>
    </footer>
  )
}
