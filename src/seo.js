import { company } from './data'

export const SITE_NAME = 'Комфортный трансфер'
export const DEFAULT_TITLE = 'Трансфер из аэропорта Минск и по Беларуси'
export const DEFAULT_DESCRIPTION =
  'Комфортный трансфер: встреча в аэропорту Минск, поездки в аэропорт и между городами Беларуси. Цена известна заранее, заказ онлайн или по телефону.'

export const pages = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  '/tariffs': {
    title: 'Тарифы на трансфер',
    description: 'Тарифы Комфорт, Комфорт +, Бизнес и микроавтобус. Стоимость трансфера из аэропорта Минск и между городами Беларуси.',
  },
  '/directions': {
    title: 'Направления трансфера',
    description: 'Маршруты трансфера по Беларуси: аэропорт Минск, областные центры и другие города. Выберите точки на карте и узнайте цену.',
  },
  '/order': {
    title: 'Онлайн-заказ трансфера',
    description: 'Закажите трансфер онлайн: укажите маршрут, дату, класс автомобиля и контакты. Оператор подтвердит поездку.',
  },
  '/services': {
    title: 'Дополнительные услуги',
    description: 'Трезвый водитель, помощь при севшем аккумуляторе, буксировка и экскурсии по Беларуси.',
  },
  '/about': {
    title: 'О компании',
    description: 'Комфортный трансфер возит пассажиров в аэропорт Минск и между городами. Пунктуальность, чистые машины и понятная цена.',
  },
  '/contacts': {
    title: 'Контакты',
    description: `Телефон, почта и адрес офиса ${SITE_NAME}. Приём заявок круглосуточно.`,
  },
}

export const routePaths = Object.keys(pages)

export function siteOrigin() {
  const fromEnv = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '')
  if (fromEnv) return fromEnv
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

export function phoneHref(phone = company.phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, '')}`
}

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    document.head.appendChild(el)
  }
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function upsertJsonLd(id, data) {
  let el = document.getElementById(id)
  if (!el) {
    el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = id
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

export function localBusinessLd(origin = siteOrigin()) {
  return {
    '@context': 'https://schema.org',
    '@type': ['TaxiService', 'LocalBusiness'],
    name: SITE_NAME,
    legalName: company.legalName,
    description: DEFAULT_DESCRIPTION,
    url: origin || undefined,
    telephone: company.phone,
    email: company.email,
    image: origin ? `${origin}/og-cover.png` : undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'ул. Смоленская, дом 52, оф. 14',
      addressLocality: 'Минск',
      postalCode: '220037',
      addressCountry: 'BY',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 53.902, longitude: 27.561 },
    areaServed: { '@type': 'Country', name: 'Беларусь' },
    openingHours: 'Mo-Su 00:00-23:59',
    priceRange: 'BYN',
    taxID: company.unp,
  }
}

export function applySeo(route) {
  const page = pages[route.path] || pages['/']
  const origin = siteOrigin()
  const path = route.path === '/' ? '/' : route.path
  const url = origin ? `${origin}${path}` : path
  const title = `${page.title} — ${SITE_NAME}`
  const image = origin ? `${origin}/og-cover.png` : '/og-cover.png'
  const imageAlt = 'Логотип Комфортного трансфера: трансфер из аэропорта Минск и поездки по Беларуси'

  document.title = title
  document.documentElement.lang = 'ru'

  upsertMeta('meta[name="description"]', { name: 'description', content: page.description })
  upsertMeta('meta[name="robots"]', { name: 'robots', content: 'index, follow' })
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title })
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: page.description })
  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' })
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'ru_BY' })
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SITE_NAME })
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: url })
  upsertMeta('meta[property="og:image"]', { property: 'og:image', content: image })
  upsertMeta('meta[property="og:image:secure_url"]', { property: 'og:image:secure_url', content: image })
  upsertMeta('meta[property="og:image:type"]', { property: 'og:image:type', content: 'image/png' })
  upsertMeta('meta[property="og:image:width"]', { property: 'og:image:width', content: '1200' })
  upsertMeta('meta[property="og:image:height"]', { property: 'og:image:height', content: '630' })
  upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: imageAlt })
  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' })
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title })
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: page.description })
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image })
  upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt', content: imageAlt })
  upsertLink('canonical', url)

  upsertJsonLd('ld-business', localBusinessLd(origin))
  upsertJsonLd('ld-breadcrumb', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: origin ? `${origin}/` : '/' },
      ...(route.path === '/'
        ? []
        : [{ '@type': 'ListItem', position: 2, name: page.title, item: url }]),
    ],
  })
}
