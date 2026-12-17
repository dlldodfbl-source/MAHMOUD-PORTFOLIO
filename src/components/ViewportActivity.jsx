import { useEffect } from 'react';
import '../styles/ViewportActivity.css';

// Pause the existing CSS timelines outside the viewport; resume at the same
// point on re-entry. No hidden content, replacement effects, or per-frame work.
export default function ViewportActivity({ children }) {
  useEffect(() => {
    const targets = [...document.querySelectorAll('.hero, .service-card, .service-visual, .journey-opening, .journey-year, .journey-progress, .journey-progress-node, .journey-progress-runner, .site-footer, .contact-page, .chat-profile')];
    const visible = new Set();
    const sync = node => node.classList.toggle('motion-suspended', document.hidden || !visible.has(node));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
        sync(entry.target);
      });
    }, { rootMargin: '150px 0px' });
    targets.forEach(node => observer.observe(node));
    const onVisibility = () => targets.forEach(sync);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      targets.forEach(node => node.classList.remove('motion-suspended'));
    };
  }, []);
  return children;
}
