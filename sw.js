// Keeps the whole site on the device after the first visit. vite.config.ts fills in the name, the files and the first script.
const NAME = "ee320-lessons-ff3069ea27c1"
const FILES = ["manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","assets/index-CNTAdi8R.js","assets/am-C4-A69mh.js","assets/armstrong-D2DOheU7.js","assets/bandwidth-D_xq7A0P.js","assets/bask-bpsk-Bw0s2W8C.js","assets/bfsk-DMdWBR4e.js","assets/blocks-DgIg8GJv.js","assets/costas-C-nIY9Sx.js","assets/delta-CA3lKM0A.js","assets/dm-dpcm-er7vECLL.js","assets/dsb-sc-DZwQk2F7.js","assets/elements-DMMahyRE.js","assets/energy-psd-4B0hhdks.js","assets/envelope-detector-DlKT9m4a.js","assets/fdm-BVJJPIrQ.js","assets/fm-bandwidth-Cmnuj6J4.js","assets/fm-stereo-B1FKPtnh.js","assets/focus-bench-D-BwEOju.js","assets/fourier-series-CnbTgUpA.js","assets/line-codes-CoQxEU9q.js","assets/lti-CmTu-0EH.js","assets/marks-DVzhHcB7.js","assets/math-text-BQUbe9eP.js","assets/model-Dlt4yMsP.js","assets/nbfm-lshopwP_.js","assets/networks-CE_R80ws.js","assets/noise-snr-Dl5EaGKR.js","assets/pam-IiBp76p_.js","assets/pcm-B7qNrAvO.js","assets/plane-DtqvLvkf.js","assets/pll-TaxlmwCj.js","assets/pm-fm-cDCtATwt.js","assets/pwm-ppm-w8VOnUQg.js","assets/qam-C4C3RKmR.js","assets/qpsk-BIQ2VeYt.js","assets/quantization-r4iI7PUu.js","assets/resources-Cyjl6QDA.js","assets/sampling-CxQZzpTo.js","assets/signal-types-CD--hz82.js","assets/sim-rD1ILplA.js","assets/slope-detector-BzTTZDn_.js","assets/spectrum-Z1UOuq96.js","assets/ssb-p-Ou864A.js","assets/superhet-BY62AT-d.js","assets/table-CE0qfoTi.js","assets/tdm-GT-LttJW.js","assets/tones-gSsLhSFJ.js","assets/vco-m5pcJd67.js","assets/vsb-r6GhVeHG.js","assets/wbfm-D3fh5emV.js","assets/why-modulate-CywWSv-M.js","assets/with-map-CcnOC-8g.js","assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","assets/KaTeX_Main-Bold-Cx986IdX.woff2","assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","assets/KaTeX_Main-Regular-B22Nviop.woff2","assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","assets/KaTeX_Math-Italic-t53AETM-.woff2","assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","assets/KaTeX_Script-Regular-D3wIWfF6.woff2","assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","assets/ibm-plex-sans-latin-400-normal-CDDApCn2.woff2","assets/ibm-plex-sans-latin-500-normal-6ng42L7E.woff2","assets/ibm-plex-sans-latin-600-normal-CuJfVYMP.woff2","assets/index-DqQPCIBM.css","assets/title-C-RF6ebG.woff2"]
const START = "assets/index-CNTAdi8R.js"
/** the server has this long to send the page, milliseconds. Then the one on the device is shown */
const PATIENCE = 3000

// Straight from the server: the browser may hold the page of the version before for some minutes.
// The files in assets have their version in the name, so a copy of the browser is right.
const fresh = (file) => new Request(file, { cache: "reload" })

self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const page = await fetch(fresh("./"))
      // The server can still hand out the old page while it changes to this version. Then the next visit tries again.
      if (!page.ok || !(await page.clone().text()).includes(START))
        throw new Error("The page is not of this version yet")
      try {
        const cache = await caches.open(NAME)
        await cache.addAll(FILES.map((f) => (f.startsWith("assets/") ? f : fresh(f))))
        await cache.put("./", page)
      } catch (error) {
        await caches.delete(NAME)
        throw error
      }
      await self.skipWaiting()
    })()
  )
)

// A page of an older version can still be open, and it takes its lessons from its own copy. So the last two stay.
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      const before = (await caches.keys()).filter((n) => n.startsWith("ee320-lessons-") && n !== NAME)
      await Promise.all(before.slice(0, -2).map((n) => caches.delete(n)))
      // the page of the first visit is served from here too
      await self.clients.claim()
    })()
  )
)

// The page comes from the server, so a new version is seen at the first visit. Without a connection it is the page of this version.
async function page(request) {
  const copy = await (await caches.open(NAME)).match("./")
  const sent = fetch(request.url, { cache: "no-cache" }).catch(() => undefined)
  const late = new Promise((done) => setTimeout(done, PATIENCE))
  const answer = await (copy ? Promise.race([sent, late]) : sent)
  return answer?.ok && !answer.redirected ? answer : (copy ?? fetch(request))
}
// every other file has its version in the name, or never changes
const file = async (request) =>
  (await (await caches.open(NAME)).match(request)) ?? (await caches.match(request)) ?? fetch(request)

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith(".pdf")) return
  e.respondWith(e.request.mode === "navigate" ? page(e.request) : file(e.request))
})
