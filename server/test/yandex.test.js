import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inBelarus, resolvePlace, safeUri, suggestLabel, suggestPlaces, yandexConfigured } from '../src/yandex.js'

test('подпись подсказки собирается из адреса или названия', () => {
  assert.equal(suggestLabel({ address: { formatted_address: 'Минск, Немига, 3' } }), 'Минск, Немига, 3')
  assert.equal(suggestLabel({ title: { text: 'Немига' }, subtitle: { text: 'Минск' } }), 'Немига, Минск')
  assert.equal(safeUri('ymapsbm1://geo?data=abc'), 'ymapsbm1://geo?data=abc')
  assert.equal(safeUri('https://example.com'), '')
  assert.equal(inBelarus(53.9, 27.56), true)
  assert.equal(inBelarus(55.75, 37.62), false)
})

test('без ключей Яндекс считается ненастроенным', () => {
  const suggest = process.env.YANDEX_SUGGEST_KEY
  const geocoder = process.env.YANDEX_GEOCODER_KEY
  const common = process.env.YANDEX_API_KEY
  delete process.env.YANDEX_SUGGEST_KEY
  delete process.env.YANDEX_GEOCODER_KEY
  delete process.env.YANDEX_API_KEY
  assert.equal(yandexConfigured(), false)
  if (suggest != null) process.env.YANDEX_SUGGEST_KEY = suggest
  if (geocoder != null) process.env.YANDEX_GEOCODER_KEY = geocoder
  if (common != null) process.env.YANDEX_API_KEY = common
})

test('геосаджест и геокодер разбирают ответ Яндекса', async () => {
  process.env.YANDEX_API_KEY = 'test-key'
  const original = globalThis.fetch
  globalThis.fetch = async (url) => {
    const href = String(url)
    if (href.includes('suggest-maps.yandex.ru')) {
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          results: [{
            title: { text: 'Немига, 3' },
            subtitle: { text: 'Минск' },
            address: { formatted_address: 'Беларусь, Минск, улица Немига, 3' },
            uri: 'ymapsbm1://geo?data=nemiga',
          }],
        }),
      }
    }
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        response: {
          GeoObjectCollection: {
            featureMember: [{
              GeoObject: {
                name: 'улица Немига, 3',
                Point: { pos: '27.551000 53.904000' },
                metaDataProperty: {
                  GeocoderMetaData: {
                    text: 'Беларусь, Минск, улица Немига, 3',
                    Address: { country_code: 'BY' },
                  },
                },
              },
            }],
          },
        },
      }),
    }
  }

  try {
    const items = await suggestPlaces('Немига')
    assert.equal(items[0].name, 'Беларусь, Минск, улица Немига, 3')
    assert.equal(items[0].uri, 'ymapsbm1://geo?data=nemiga')
    const place = await resolvePlace({ uri: items[0].uri, text: items[0].name })
    assert.equal(place.id, 'geo:53.90400:27.55100')
    assert.equal(place.lat, 53.904)
    assert.equal(place.lon, 27.551)
  } finally {
    globalThis.fetch = original
    delete process.env.YANDEX_API_KEY
  }
})
