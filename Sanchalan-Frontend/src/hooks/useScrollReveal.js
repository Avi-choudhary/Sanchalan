import { useEffect } from 'react';

/**
 * Custom hook to initialize IntersectionObserver for elements with .reveal-item and .reveal-item-left
 */
export function useScrollReveal() {
  useEffect(() => {
    const observerCallback = (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // Reveal once
        }
      });
    };

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1,
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    const elements = document.querySelectorAll('.reveal-item, .reveal-item-left');
    
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
}
