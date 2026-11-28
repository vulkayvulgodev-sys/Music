/* Service worker & mobile viewport integration. Local audio files are not uploaded. */
if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
const updateMobileHeight = () => document.documentElement.style.setProperty('--viewport-height', `${window.innerHeight}px`);
window.addEventListener('resize', updateMobileHeight, { passive:true });
updateMobileHeight();
