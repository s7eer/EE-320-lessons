// Keeps the whole site on the device after the first visit. vite.config.ts fills in the name, the files and the first script.
const NAME = "ee320-lessons-f4baca70bb76"
const FILES = ["manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","assets/index-B3AsrNEh.js","assets/am-DSuSpUE0.js","assets/armstrong-Dn6Roq9G.js","assets/bandwidth-BdG6pDdD.js","assets/bask-bpsk-nX4Ms9r2.js","assets/bfsk-FAxkfVYi.js","assets/blocks-B9dgIsHl.js","assets/costas-DqnhGTUW.js","assets/delta-D9l47Jy_.js","assets/dm-dpcm-BlJ_LqcK.js","assets/dsb-sc-SuUfL1k_.js","assets/elements-SQboFbU-.js","assets/energy-psd-0EogrZV8.js","assets/envelope-detector-B2OLq5YF.js","assets/fdm-2fyXzcQl.js","assets/fm-bandwidth-fIyqeVc0.js","assets/fm-stereo-Ca58wI_f.js","assets/focus-bench-lSUzbDq9.js","assets/fourier-series--i0sHgDt.js","assets/line-codes-C_VWrdz1.js","assets/lti-DnSMJoQt.js","assets/marks-Bh7vM3LR.js","assets/math-text-B47aec3R.js","assets/model-SKGfLi-v.js","assets/nbfm-DnfdW-ao.js","assets/networks-B-fVyCNZ.js","assets/noise-snr-BZ3UF0ox.js","assets/pam-BCKjnlxA.js","assets/pcm-1-oGwwcI.js","assets/plane-CP-VnpDI.js","assets/pll-DkqLgcTx.js","assets/pm-fm-Btg50wPf.js","assets/pwm-ppm-Drol_PrA.js","assets/qam-DzRrbBpW.js","assets/qpsk-Bzv_J2Um.js","assets/quantization-CVH1aRGp.js","assets/resources-DwngffQG.js","assets/sampling-BFr2OCKE.js","assets/signal-types-CCS3iwrY.js","assets/sim-k3sNmeNc.js","assets/slope-detector-DS16UE6B.js","assets/spectrum-DQVONU3z.js","assets/ssb-BjMr6EKO.js","assets/superhet-BYYZ-l_d.js","assets/table-DyJoDMTt.js","assets/tdm-DIdtoRcT.js","assets/tones-B8VumyiO.js","assets/types-DOc6skV4.js","assets/vco-BFBhExzc.js","assets/vsb-CUaT_25m.js","assets/wbfm-CA5SNofw.js","assets/why-modulate-CqtxtEmn.js","assets/with-map-DTwy-UWt.js","assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","assets/KaTeX_Main-Bold-Cx986IdX.woff2","assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","assets/KaTeX_Main-Regular-B22Nviop.woff2","assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","assets/KaTeX_Math-Italic-t53AETM-.woff2","assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","assets/KaTeX_Script-Regular-D3wIWfF6.woff2","assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","assets/ibm-plex-sans-latin-400-normal-CDDApCn2.woff2","assets/ibm-plex-sans-latin-500-normal-6ng42L7E.woff2","assets/ibm-plex-sans-latin-600-normal-CuJfVYMP.woff2","assets/index-CdyqIpQC.css","assets/title-CJuWUTzY.woff2"]
const START = "assets/index-B3AsrNEh.js"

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
  const url = new URL(e.request.url)
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith(".pdf")) return
  // from this version first: the page and its lessons belong together
  const page = e.request.mode === "navigate"
  e.respondWith(
    caches
      .open(NAME)
      .then((c) => c.match(page ? "./" : e.request))
      .then((r) => r || fetch(e.request))
  )
})
