import Vue from 'vue'

import {sanitizeHtml} from '@/common/sanitize'

// v-safe-html="alert.text"

export default Vue.directive('safe-html', {
  bind(el, binding) {
    el.innerHTML = sanitizeHtml(binding.value)
  },
  update(el, binding) {
    if (binding.value !== binding.oldValue) {
      el.innerHTML = sanitizeHtml(binding.value)
    }
  }
})
