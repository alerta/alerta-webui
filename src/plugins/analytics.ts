import {Route} from 'vue-router'

declare global {
  interface Window {
    dataLayer: Array<any>
    gtag: (...args: any[]) => void
  }
}

const GoogleAnalytics = {
  install(Vue, {trackingId, router}) {
    if (!trackingId) {
      Vue.prototype.$track = () => {}
    } else {
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${trackingId}`
      const head: HTMLElement = document.head!
      head.appendChild(script)

      function gtag(...args: any[]) {
        const dataLayer = (window.dataLayer = window.dataLayer || [])
        dataLayer.push(arguments)
      }

      const base = (router.options.base || '/').replace(/\/$/, '')
      let page = pageOf(router.currentRoute, base)

      gtag('js', new Date())
      gtag('config', trackingId, {send_page_view: false, ...page})

      Vue.prototype.$track = function (action: string, params?: object) {
        gtag('event', action, {...page, ...params})
      }

      router.afterEach(to => {
        page = pageOf(to, base)
        gtag('event', 'page_view', page)
      })
    }
  }
}

function pageOf(route: Route, base: string) {
  const record = route.matched[route.matched.length - 1]
  const path = record ? record.path : '/'
  return {page_path: path, page_location: window.location.origin + base + path}
}

export default GoogleAnalytics
