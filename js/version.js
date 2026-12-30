// Scritto da tools/release.mjs: numero crescente, uguale per tutti i file della stessa pubblicazione.
export const BUILD = 5;
/** Indirizzo di un'immagine, legato alla versione cosi' la cache non mescola file vecchi e nuovi. */
export const asset = path => `${path}?v=${BUILD}`;
