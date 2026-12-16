/* Navidad: del 1 de diciembre al 6 de enero la portada común se reemplaza por el arbolito. Fuera de esas fechas no hace nada. */
(function(){ var d = new Date(), m = d.getMonth(); if (m === 11 || (m === 0 && d.getDate() <= 6)) document.documentElement.setAttribute('data-nav', '1'); })();
