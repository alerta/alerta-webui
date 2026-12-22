import Vue from 'vue'
import i18n from '@/plugins/i18n'
import capitalize from '@/filters/capitalize'

export function alertStatus(value) {
  const key = `statuses.${value}`
  return i18n.te(key, 'en') ? i18n.t(key) : capitalize(value)
}

export default Vue.filter('alertStatus', alertStatus)
