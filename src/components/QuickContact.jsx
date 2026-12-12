import { BUSINESS, lineMessageUrl, phoneText } from '../data/business'
import { useLanguage } from '../i18n'

// LINE + phone pair used in the menu and the floating bar.
export function QuickContact({ location, className = '', showCall = true }) {
  const { lang, copy } = useLanguage()
  const phone = BUSINESS.phones[0]
  return (
    <div className={`quick-contact ${className}`} data-analytics-location={location}>
      <a
        className="button quick-line"
        href={lineMessageUrl(copy.contact.hello)}
        target="_blank"
        rel="noreferrer"
      >
        {copy.contact.line}
        <span aria-hidden="true">↗</span>
      </a>
      {showCall && (
        <a
          className="quick-call"
          href={`tel:${phone.tel}`}
        >
          {copy.contact.call}{' '}
          <span className="quick-call-number">{phoneText(phone, lang)}</span>
        </a>
      )}
    </div>
  )
}
