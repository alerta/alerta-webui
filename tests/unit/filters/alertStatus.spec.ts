import i18n from '@/plugins/i18n'
import {alertStatus} from '@/filters/alertStatus'

describe('alertStatus', () => {
  afterEach(() => {
    i18n.locale = 'en'
  })

  it('translates a status into the current language', () => {
    i18n.locale = 'sv'
    expect(alertStatus('ack')).toBe('Kvitterad')
    i18n.locale = 'de'
    expect(alertStatus('shelved')).toBe('Aufgeschoben')
  })

  it('shows English statuses as before', () => {
    const statuses = ['open', 'assign', 'ack', 'shelved', 'blackout', 'closed', 'expired', 'unknown']
    expect(statuses.map(s => alertStatus(s))).toEqual([
      'Open',
      'Assign',
      'Ack',
      'Shelved',
      'Blackout',
      'Closed',
      'Expired',
      'Unknown'
    ])
  })

  it('capitalizes a status it has no translation for', () => {
    i18n.locale = 'sv'
    expect(alertStatus('UNACK')).toBe('UNACK')
    expect(alertStatus('custom')).toBe('Custom')
    expect(alertStatus(null)).toBe('')
  })

  it('defines every status in every language', () => {
    const messages = i18n.messages as any
    const statuses = Object.keys(messages.en.statuses)
    for (const locale of Object.keys(messages)) {
      expect([locale, Object.keys(messages[locale].statuses)]).toEqual([locale, statuses])
    }
  })
})
