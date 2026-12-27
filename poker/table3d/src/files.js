/** where the pictures, models and sounds lie; the page that opens the scene says so before anything is loaded */
let base = 'assets/';
export const setBase = (url) => { base = url; };
export const asset = (file) => base + file;
