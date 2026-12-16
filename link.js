(() => {
  const ua = navigator.userAgent || "";
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // TikTok's in-app browser often refuses intent:// links, so keep the normal https link there.
  const isTikTok = /musical_ly|Bytedance|TikTok/i.test(ua);
  const q = new URLSearchParams(location.search);
  // bluff-labs.com/?s=tiktok  ->  shows up as utm_source=tiktok in Play Console (acquisition reports)
  const source = (q.get("s") || q.get("utm_source") || "").replace(/[^\w.-]/g, "").slice(0, 40) || "soruco-labs";
  const campaign = (q.get("c") || q.get("utm_campaign") || "").replace(/[^\w.-]/g, "").slice(0, 40);
  let ref = "utm_source=" + source + "&utm_medium=link_hub";
  if (campaign) ref += "&utm_campaign=" + campaign;

  document.querySelectorAll("[data-play]").forEach(a => {
    const pkg = a.dataset.play;
    const web = "https://play.google.com/store/apps/details?id=" + pkg + "&referrer=" + encodeURIComponent(ref);
    a.href = web;
    if (isAndroid && !isTikTok) {
      // Opens the Play Store app directly from Instagram / Chrome; falls back to the web page.
      a.href = "intent://details?id=" + pkg + "&referrer=" + encodeURIComponent(ref) +
        "#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=" + encodeURIComponent(web) + ";end";
    }
  });

  if (isIOS) document.querySelectorAll(".ios-note").forEach(n => n.hidden = false);

  // Keep ?s=... when switching language; remember the choice instead of putting ?lang= in the URL.
  document.querySelectorAll("[data-keep-query]").forEach(a => {
    const p = new URLSearchParams(location.search); p.delete("lang");
    const qs = p.toString();
    a.href = a.getAttribute("href") + (qs ? "?" + qs : "") + location.hash;
    a.addEventListener("click", () => { try { localStorage.setItem("bl-lang", a.lang); } catch (e) {} });
  });

  const tr = document.documentElement.lang === 'tr';
  const share = document.querySelector('.share');
  if (share) {
    const original = share.textContent;
    let timer;
    share.setAttribute('aria-live','polite');
    share.addEventListener('click', async () => {
      const url = new URL(share.dataset.url, location.origin).href;
      try {
        await navigator.clipboard.writeText(url);
        share.textContent = share.dataset.copied;
        clearTimeout(timer);
        timer = setTimeout(() => share.textContent = original, 1800);
      } catch {
        let box = document.querySelector('.copy-url');
        if (!box) {
          box = document.createElement('input');
          box.className = 'copy-url';
          box.readOnly = true;
          box.setAttribute('aria-label',tr ? 'Kopyalanacak bağlantı' : 'Link to copy');
          share.after(box);
        }
        box.value = url;
        box.focus();
        box.select();
      }
    });
  }
  const search = document.querySelector('.filters input');
  if (search) {
    const team = document.querySelector('.filters select');
    const roles = [...document.querySelectorAll('.roster details')];
    const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
    function filter() {
      let count = 0;
      for (const role of roles) {
        const match = normalize(role.querySelector('span').textContent).includes(normalize(search.value.trim()));
        role.hidden = !match || !!team.value && role.dataset.team !== team.value;
        if (!role.hidden) count++;
      }
      document.querySelector('output').textContent = count ? (tr ? count+' rol' : count+' roles') : (tr ? 'Rol bulunamadı.' : 'No roles found.');
    }
    search.addEventListener('input',filter);
    team.addEventListener('change',filter);
    filter();
  }
})();
