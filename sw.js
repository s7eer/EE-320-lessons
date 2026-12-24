// Keeps the whole site on the device after the first visit. vite.config.ts fills in the name, the files and the first script.
const NAME = "ee320-lessons-2059f533ca47"
const FILES = ["manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","assets/index-DxxRGstS.js","assets/am-BWUG-MCI.js","assets/armstrong-D8EoQT0M.js","assets/bandwidth-k2E4IL_x.js","assets/bask-bpsk-iqV89qMy.js","assets/bfsk-B7Ronp4K.js","assets/blocks-Cw6tiYTi.js","assets/costas-acQ_MMOO.js","assets/delta-Dg1VOdBq.js","assets/dm-dpcm-CAX8EJlE.js","assets/dsb-sc-D_buDygF.js","assets/elements-Dt8jNfEA.js","assets/energy-psd-oeXgDu4I.js","assets/envelope-detector-Dnqpb04V.js","assets/fdm-DLXhO-LH.js","assets/fm-bandwidth-CGQg2_1-.js","assets/fm-stereo-ChJifJDI.js","assets/focus-bench-D7cYWeog.js","assets/fourier-series-CbAaP5gD.js","assets/line-codes-DsoMweRz.js","assets/lti-D42jTPIA.js","assets/marks-BpV3iWlW.js","assets/math-text-B4Yasyk7.js","assets/model-ByZK0Gjc.js","assets/nbfm-VpWbwC3w.js","assets/networks-Du19mYxf.js","assets/noise-snr-vSsg080W.js","assets/pam-BywyBAuN.js","assets/pcm-C5PEdOK4.js","assets/plane-BdDGs-BW.js","assets/pll-CLglAda9.js","assets/pm-fm-HnTgYk5j.js","assets/pwm-ppm-B5UAxxiU.js","assets/qam-CeE2b_Xq.js","assets/qpsk-CdPCSf-K.js","assets/quantization-CX5K_Pde.js","assets/resources-BNcUjhw5.js","assets/sampling-ChQd1RwF.js","assets/signal-types-C51VLPon.js","assets/sim-ChIHCHdv.js","assets/slope-detector-COJS7r5k.js","assets/spectrum-CgyUDo_q.js","assets/ssb-C59r-ZAk.js","assets/superhet-BH7MGDBf.js","assets/table-XCqTRssY.js","assets/tdm-CWRn9V2w.js","assets/tones-CQsxqYfJ.js","assets/types-DOc6skV4.js","assets/vco-DXf3hG5F.js","assets/vsb-BeuK8B3a.js","assets/wbfm-B6n3n8xy.js","assets/why-modulate-dpX8XxCH.js","assets/with-map-DslwTMTG.js","assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","assets/KaTeX_Main-Bold-Cx986IdX.woff2","assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","assets/KaTeX_Main-Regular-B22Nviop.woff2","assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","assets/KaTeX_Math-Italic-t53AETM-.woff2","assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","assets/KaTeX_Script-Regular-D3wIWfF6.woff2","assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","assets/ibm-plex-sans-latin-400-normal-CDDApCn2.woff2","assets/ibm-plex-sans-latin-500-normal-6ng42L7E.woff2","assets/ibm-plex-sans-latin-600-normal-CuJfVYMP.woff2","assets/index-T8jjqioa.css"]
const START = "assets/index-DxxRGstS.js"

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
      const cache = await caches.open(NAME)
      await cache.addAll(FILES.map((f) => (f.startsWith("assets/") ? f : fresh(f))))
      await cache.put("./", page)
    })()
  )
)

self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((all) =>
        Promise.all(all.filter((n) => n.startsWith("ee320-lessons-") && n !== NAME).map((n) => caches.delete(n)))
      )
  )
)

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return
  // from this version first: the page and its lessons belong together
  const page = e.request.mode === "navigate"
  e.respondWith(
    caches
      .open(NAME)
      .then((c) => c.match(page ? "./" : e.request))
      .then((r) => r || fetch(e.request))
  )
})
