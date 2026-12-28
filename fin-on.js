/* Fin de año: marca la página y elige el mensaje según el día. Hasta el 31/12 agradece; del 1 al 10 de enero saluda el año nuevo; después no hace nada.
   En prueba.html se ve siempre. ?fin=1 muestra el de enero. */
(function(){
  var d = new Date(), m = d.getMonth(), n = d.getDate(), t = /prueba/.test(location.pathname), e = (m === 0 && n <= 10) || /[?&]fin=1/.test(location.search);
  if (e || t || (m === 11 && n >= 26)) document.documentElement.setAttribute('data-fin', e ? 'enero' : 'diciembre');
})();
