/* Focusero — açılış */
(function boot() {
  G.load();
  navigator.storage?.persist?.(); // tarayıcı araştırma kaydını kendiliğinden silmesin
  document.body.insertAdjacentHTML('afterbegin', ART.defs());
  FX.init();
  UI.init();
  UI.applyFaction();
  // İlk dokunuşta ses motorunu aç (tarayıcı kuralı)
  const unlock = () => { SFX.init(); window.removeEventListener('pointerdown', unlock); };
  window.addEventListener('pointerdown', unlock);
  // Kısayol: URL'de #ekran ile doğrudan açma (ör. index.html#dragons)
  const direct = location.hash.slice(1);
  if (direct && (DEMO || direct !== 'clan') && SCREENS[direct] && G.s.faction) UI.go(direct, {}, { trans: 'none' });
  else UI.go('splash', {}, { trans: 'none' });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
})();
