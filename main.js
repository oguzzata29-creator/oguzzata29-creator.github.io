(() => {
  "use strict";

  const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const acilis = document.querySelector(".acilis");

  if (!azHareket) {
    document.documentElement.classList.add("js");
    requestAnimationFrame(() => requestAnimationFrame(() => acilis && acilis.classList.add("hazir")));
  }

  // Kaydırınca üst çubuğa hafif gölge
  const cubuk = document.querySelector(".ust-cubuk");
  const golge = () => cubuk && cubuk.classList.toggle("golgeli", window.scrollY > 8);
  golge();
  window.addEventListener("scroll", golge, { passive: true });

  // Kaydırmaya bağlı açılış sahnesi
  const pin = acilis && acilis.querySelector(".acilis-pin");
  if (!azHareket && acilis && pin) {
    const kok = document.documentElement;
    const aralik = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
    const yumusak = (t) => t * t * (3 - 2 * t);
    let hedef = 0, simdi = 0, kare = 0;

    const sigiyor = () => {
      const ustH = cubuk ? cubuk.offsetHeight : 0;
      kok.style.setProperty("--ust-h", ustH + "px");
      kok.classList.add("kaydir");
      // Sahne ekrana sığmıyorsa sabitleme yapma, düz açılış kalsın
      if (pin.offsetHeight > window.innerHeight - ustH + 2) kok.classList.remove("kaydir");
    };

    const olc = () => {
      if (!kok.classList.contains("kaydir")) return 0;
      const yol = acilis.offsetHeight - pin.offsetHeight;
      return yol > 0 ? aralik(-acilis.getBoundingClientRect().top, 0, yol) : 0;
    };

    const ciz = () => {
      simdi += (hedef - simdi) * 0.16;
      if (Math.abs(hedef - simdi) < 0.0005) simdi = hedef;
      const a1 = yumusak(aralik(simdi, 0.2, 0.46));
      const a2 = yumusak(aralik(simdi, 0.58, 0.84));
      acilis.style.setProperty("--p", simdi.toFixed(4));
      acilis.style.setProperty("--a1", a1.toFixed(4));
      acilis.style.setProperty("--a2", a2.toFixed(4));
      acilis.dataset.adim = simdi < 0.33 ? "0" : simdi < 0.71 ? "1" : "2";
      kare = simdi !== hedef ? requestAnimationFrame(ciz) : 0;
    };

    const guncelle = () => {
      hedef = olc();
      if (!kare) kare = requestAnimationFrame(ciz);
    };

    sigiyor();
    guncelle();
    window.addEventListener("scroll", guncelle, { passive: true });
    window.addEventListener("resize", () => { sigiyor(); guncelle(); });
  }

  // Kapanış banner'ı: kaydırdıkça kutu açılır (video kare kare ilerler)
  const bant = document.querySelector(".iletisim-bant");
  if (!azHareket && bant && "IntersectionObserver" in window) {
    const aralik = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
    const video = document.createElement("video");
    video.className = "bant-video";
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("aria-hidden", "true");
    video.preload = "auto";
    let hedef = 0, simdi = 0, kare = 0, hazir = false;

    const olc = () => {
      const r = bant.getBoundingClientRect();
      const vh = window.innerHeight;
      // Bant ekranın altına girince başlar, üst kısma yaklaşınca kutu tam açık olur
      return aralik(vh * 0.9 - r.top, 0, vh * 0.6);
    };

    const ciz = () => {
      simdi += (hedef - simdi) * 0.18;
      if (Math.abs(hedef - simdi) < 0.001) simdi = hedef;
      let yerinde = true;
      if (hazir && video.duration) {
        const t = simdi * (video.duration - 0.05);
        yerinde = !video.seeking && Math.abs(video.currentTime - t) <= 0.02;
        // Önceki sarma bitmeden yenisini isteme; yoksa tarayıcı geride kalır
        if (!video.seeking && !yerinde) video.currentTime = t;
      }
      const bitti = simdi === hedef && yerinde;
      kare = bitti ? 0 : requestAnimationFrame(ciz);
    };

    const guncelle = () => {
      hedef = olc();
      if (!kare) kare = requestAnimationFrame(ciz);
    };

    const yukle = () => {
      const kaynak = window.innerWidth < 760 ? "video/kutu-540.mp4" : "video/kutu-1080.mp4";
      // Dosyanın tamamını önceden al: telefonlarda da ileri-geri sarma akıcı olsun
      fetch(kaynak)
        .then((y) => (y.ok ? y.blob() : Promise.reject(y.status)))
        .then((b) => {
          video.src = URL.createObjectURL(b);
          video.addEventListener("loadeddata", () => {
            hazir = true;
            bant.classList.add("video-hazir");
            simdi = hedef = olc();
            video.currentTime = simdi * (video.duration - 0.05);
          }, { once: true });
          video.load();
        })
        .catch(() => { /* video gelmezse durağan görsel kalır */ });
      const resim = bant.querySelector("img");
      if (resim) resim.after(video); else bant.prepend(video);
      window.addEventListener("scroll", guncelle, { passive: true });
      window.addEventListener("resize", guncelle);
    };

    const gozcu = new IntersectionObserver((girisler) => {
      if (girisler.some((g) => g.isIntersecting)) { gozcu.disconnect(); yukle(); }
    }, { rootMargin: "900px 0px" });
    gozcu.observe(bant);
  }

  // Mobil menü
  const dugme = document.getElementById("menu-dugme");
  const gezinti = document.getElementById("gezinti");
  if (!dugme || !gezinti) return;

  const kapat = (odakGeri) => {
    gezinti.classList.remove("acik");
    dugme.setAttribute("aria-expanded", "false");
    if (odakGeri) dugme.focus();
  };

  dugme.addEventListener("click", () => {
    const acik = dugme.getAttribute("aria-expanded") === "true";
    if (acik) return kapat(false);
    gezinti.classList.add("acik");
    dugme.setAttribute("aria-expanded", "true");
  });

  gezinti.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => kapat(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && gezinti.classList.contains("acik")) kapat(true);
  });

  document.addEventListener("click", (e) => {
    if (gezinti.classList.contains("acik") && !gezinti.contains(e.target) && !dugme.contains(e.target)) kapat(false);
  });
})();
