import { getTourPlans } from '../data/tours'
import { useLanguage } from '../i18n'
import { EXPERIENCE_COPY } from '../data/experienceCopy'

export function GuestInput({ value, onChange, id, error, label, min = 1, max = 50, less, more, describedBy }) {
  const { lang } = useLanguage()
  const copy = EXPERIENCE_COPY[lang].pricing
  const described = [error ? `${id}-error` : '', describedBy || ''].filter(Boolean).join(' ')
  return (
    <div className="guest-field">
      <label htmlFor={id} className="field-label">
        {label || copy.guests}
      </label>
      <div className="guest-stepper">
        <button
          type="button"
          aria-label={less || (lang === 'zh' ? '減少一位旅客' : 'Remove one guest')}
          disabled={Number(value) <= min}
          onClick={() => onChange(Math.max(min, Number(value || min) - 1))}
        >
          −
        </button>
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step="1"
          inputMode="numeric"
          value={value}
          aria-invalid={!!error}
          aria-describedby={described || undefined}
          onChange={(event) =>
            onChange(
              event.target.value === '' ? '' : Number(event.target.value),
            )
          }
        />
        <button
          type="button"
          aria-label={more || (lang === 'zh' ? '增加一位旅客' : 'Add one guest')}
          disabled={Number(value) >= max}
          onClick={() => onChange(Math.min(max, Number(value || 0) + 1))}
        >
          +
        </button>
      </div>
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
export function DurationInput({ value, onChange, name }) {
  const { lang } = useLanguage()
  const plans = getTourPlans(lang)
  const selected = plans.find((plan) => plan.minutes === value)
  return (
    <fieldset className="duration-field" aria-describedby={`${name}-hint`}>
      <legend className="field-label">
        {EXPERIENCE_COPY[lang].pricing.duration}
      </legend>
      <div className="duration-options">
        {plans.map((option) => (
          <label key={option.minutes}>
            <input
              type="radio"
              name={name}
              value={option.minutes}
              checked={value === option.minutes}
              onChange={() => onChange(option.minutes)}
            />
            <span>
              <span className="duration-number">{option.minutes}
                <small>{lang === 'zh' ? ' 分鐘' : ' min'}</small>
              </span>
              <small className="duration-choice-label">{option.title}</small>
            </span>
          </label>
        ))}
      </div>
      <p className="duration-hint" id={`${name}-hint`} aria-live="polite">
        {selected?.tagline}
      </p>
    </fieldset>
  )
}
