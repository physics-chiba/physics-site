/* ===== 90_boot.js ===== */
window.addEventListener('resize', kick);
buildSiteDrawer();
(function () { var h = +location.hash.slice(1).split('-')[0]; if (h === 2 || h === 3) go(h); })();
sync(); kick();
