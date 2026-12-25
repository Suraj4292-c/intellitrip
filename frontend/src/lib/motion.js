/** The gentle rise used as cards scroll into view. `index` staggers neighbours. */
export const fadeUp = (index = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { delay: (index % 6) * 0.05, duration: 0.5, ease: 'easeOut' },
});
