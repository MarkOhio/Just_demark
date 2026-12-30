import { useEffect } from 'react';
const SEL = '.product-card,.about-card,.section-head,.page-intro,.featured-shell,.detail-top,.detail-section,.support-card,.update-item,.review-item,.hero>div:first-child';
export function useReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement).sort((a, b) => {
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return Math.round(ra.top / 40) - Math.round(rb.top / 40) || ra.left - rb.left;
      });
      vis.forEach((el, i) => { el.style.setProperty('--d', Math.min(i, 8) * 110 + 'ms'); el.setAttribute('data-in', ''); io.unobserve(el); });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    const seen = new WeakSet<Element>();
    const prerendered = !!document.getElementById('__DEMARK_DATA__'); let first = true;
    const scan = () => document.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
      if (seen.has(el)) return; seen.add(el);
      if (!el.hasAttribute('data-in')) {
        el.setAttribute('data-reveal', '');
        if (first && prerendered && el.getBoundingClientRect().top < window.innerHeight) { el.setAttribute('data-static', ''); el.setAttribute('data-in', ''); } else io.observe(el);
      }
    });
    scan(); first = false;
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}
