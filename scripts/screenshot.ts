import { chromium } from 'playwright'

const DEFAULT_BASE = 'http://localhost:3000'
const DEFAULT_OUT = '/tmp/screenshot.png'
const DEFAULT_WIDTH = 1280
const DEFAULT_HEIGHT = 800

function parseArgs() {
  const args = process.argv.slice(2)
  let path = '/'
  let out = DEFAULT_OUT
  let width = DEFAULT_WIDTH
  let height = DEFAULT_HEIGHT
  let fullPage = false
  let mobile = false
  let scroll = false

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!
    if (arg === '--out' && args[i + 1]) out = args[++i]!
    else if (arg === '--width' && args[i + 1]) width = Number(args[++i])
    else if (arg === '--height' && args[i + 1]) height = Number(args[++i])
    else if (arg === '--full-page') fullPage = true
    else if (arg === '--scroll') scroll = true
    else if (arg === '--mobile') {
      mobile = true
      width = 375
      height = 812
    } else if (!arg.startsWith('--')) path = arg
  }

  return { path, out, width, height, fullPage, mobile, scroll }
}

async function main() {
  const { path, out, width, height, fullPage, mobile, scroll } = parseArgs()
  const url = path.startsWith('http') ? path : `${DEFAULT_BASE}${path}`

  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
  })
  const page = await context.newPage()

  await page.goto(url, { waitUntil: 'networkidle' })
  if (scroll) {
    // Walk the page once so lazy images load and scroll-reveal sections
    // appear; a full-page capture alone leaves them blank below the fold.
    await page.evaluate(async (step) => {
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y)
        await new Promise((resolve) => setTimeout(resolve, 120))
      }
      window.scrollTo(0, 0)
    }, height)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(800)
  }
  await page.screenshot({ path: out, fullPage })

  await browser.close()
  console.log(`Screenshot saved: ${out}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
