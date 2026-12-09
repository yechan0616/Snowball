import 'server-only'

const FONT_CSS_URL = 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@600&text='
const FONT_TIMEOUT_MS = 3000
const FONT_URL_PATTERN = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/

export async function loadKoreanFont(text: string) {
  try {
    const css = await fetch(`${FONT_CSS_URL}${encodeURIComponent(text)}`, {
      signal: AbortSignal.timeout(FONT_TIMEOUT_MS),
    }).then((response) => response.text())
    const url = FONT_URL_PATTERN.exec(css)?.[1]
    if (!url) return null
    const font = await fetch(url, { signal: AbortSignal.timeout(FONT_TIMEOUT_MS) })
    return font.ok ? await font.arrayBuffer() : null
  } catch (error) {
    console.error(error)
    return null
  }
}
