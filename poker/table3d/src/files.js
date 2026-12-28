/** where the pictures, models and sounds lie; the page that opens the scene says so before anything is loaded */
let base = 'assets/';
export const setBase = (url) => { base = url; };
/* global ASSETS_VERSION */
const version = typeof ASSETS_VERSION === 'string' ? '?v=' + ASSETS_VERSION : ''; // put in by build.mjs: the phone keeps the files until they change
export const asset = (file) => base + file + version;
