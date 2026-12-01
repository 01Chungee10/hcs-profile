/* HCS public profile: no external data fetch, tracking or browser storage. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const buttonIds = ['jump-projects', 'copy-profile', 'print-profile'];
  if (window.HRD_ASTRYX) window.HRD_ASTRYX.upgradeButtons(buttonIds);

  // Native listeners survive Astryx's asynchronous internal re-renders.
  byId('jump-projects').addEventListener('click', () => {
    const heading = byId('projects-title');
    heading.focus({preventScroll:true});
    byId('projects').scrollIntoView({
      block:'start',
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
    });
  });
  byId('print-profile').addEventListener('click', () => window.print());
  byId('copy-profile').addEventListener('click', async () => {
    const summary = [
      byId('profile-name').textContent,
      byId('profile-headline').textContent.replace(/\s+/g, ' ').trim(),
      byId('profile-summary').textContent,
      ...Array.from(document.querySelectorAll('.hero-education strong'), node => node.textContent),
      ...Array.from(document.querySelectorAll('.career-row'), row => [
        row.querySelector('.career-period').textContent,
        row.querySelector('.career-organization').textContent,
        row.querySelector('.career-role').textContent
      ].join(' · ')),
      document.querySelector('link[rel="canonical"]').href
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      byId('copy-status').textContent = '소개 요약 복사 완료.';
    } catch {
      byId('copy-status').textContent = '복사 권한 확인 필요. 페이지의 소개 문구를 직접 선택해 복사 가능.';
    }
  });

  const links = Array.from(document.querySelectorAll('.site-nav a'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const header = document.querySelector('.site-header');
  let frame = 0;
  function updateNavigation() {
    frame = 0;
    const edge = header.offsetHeight + 32;
    let current = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= edge) current = section.id;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.at(-1).id;
    for (const link of links) {
      if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const queueNavigation = () => {if (!frame) frame=requestAnimationFrame(updateNavigation);};
  const updateHeaderOffset = () => {
    document.documentElement.style.setProperty('--header-offset', header.offsetHeight + 'px');
    queueNavigation();
  };
  addEventListener('scroll', queueNavigation, {passive:true});
  addEventListener('resize', updateHeaderOffset);
  if ('ResizeObserver' in window) new ResizeObserver(updateHeaderOffset).observe(header);
  if (document.fonts) document.fonts.ready.then(queueNavigation);
  updateHeaderOffset();
  updateNavigation();
})();