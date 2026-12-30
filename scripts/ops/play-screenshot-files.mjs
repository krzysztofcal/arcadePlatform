import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { crc32, inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';

const MAX = 8_000_000;
const types = { phone:'phoneScreenshots', tablet7:'sevenInchScreenshots', tablet10:'tenInchScreenshots' };
const languages = { PL:'pl-PL', EN:'en-US' };
const hash = data => createHash('sha256').update(data).digest('hex');
const matches = (s,re) => typeof s === 'string' && re.test(s);
function check(ok,code) { if (!ok) throw new Error(code); }
function folder(key) {
  check(/^(PL|EN)-(phone|tablet7|tablet10)$/.test(key),'target_invalid');
  return key.replace(/(7|10)$/,'');
}

// The key determines both the input directory and the only writable Publisher slot.
export function parseRequest(r) {
  check(r && Object.keys(r).sort().join(',') === 'galleries,sourceSha' &&
    matches(r.sourceSha,/^[a-f0-9]{40}$/) && r.galleries && Object.keys(r.galleries).length,'request_invalid');
  const plan = {};
  for (const [key,files] of Object.entries(r.galleries)) {
    const prefix = folder(key);
    const [language,type] = key.split('-');
    check(Array.isArray(files) && files.length >= (type === 'phone' ? 3 : 4) && files.length <= 8,'count_invalid');
    const seen = new Set();
    for (const [i,f] of files.entries()) {
      check(f && Object.keys(f).sort().join(',') === 'name,sha256' &&
        matches(f.name,new RegExp('^'+prefix+'-0'+(i+1)+'-[a-z0-9-]{1,60}[.]png$')) &&
        matches(f.sha256,/^[a-f0-9]{64}$/) && !seen.has(f.sha256),'file_invalid');
      seen.add(f.sha256);
    }
    plan[languages[language]+'/'+types[type]] = files;
  }
  return plan;
}

// Accept our opaque, non-interlaced RGB exports with no text, profiles or animation.
export function validatePng(data) {
  check(data.length <= MAX && data.subarray(0,8).toString('hex') === '89504e470d0a1a0a','png_invalid');
  const compressed = [];
  let row, height;
  for (let i=8; i+12<=data.length;) {
    const n = data.readUInt32BE(i);
    const end = i+8+n;
    check(end+4<=data.length && crc32(data.subarray(i+4,end)) === data.readUInt32BE(end),'png_crc');
    const type = data.toString('latin1',i+4,i+8);
    if (i === 8) {
      check(type === 'IHDR' && n === 13 && data.subarray(i+16,end).toString('hex') === '0802000000','png_header');
      const width = data.readUInt32BE(i+8);
      height = data.readUInt32BE(i+12);
      check(width >= 1080 && height <= 3840 && width*16 === height*9,'png_dimensions');
      row = width*3+1;
    } else if (type === 'IDAT') {
      compressed.push(data.subarray(i+8,end));
    } else if (type === 'IEND') {
      check(n === 0 && end+4 === data.length && compressed.length,'png_end');
      const pixels = inflateSync(Buffer.concat(compressed),{maxOutputLength:row*height});
      check(pixels.length === row*height,'png_length');
      for (let offset=0; offset<pixels.length; offset+=row) check(pixels[offset]<=4,'png_filter');
      return;
    } else {
      check(type === 'pHYs' && n === 9 && !compressed.length,'png_chunk');
    }
    i=end+4;
  }
  throw new Error('png_incomplete');
}

export async function localRequest(sourceSha,dir,keys) {
  const galleries = {};
  for (const key of keys) {
    const path = join(dir,folder(key));
    galleries[key] = [];
    for (const name of (await readdir(path)).sort()) {
      const bytes = await readFile(join(path,name));
      validatePng(bytes);
      galleries[key].push({name,sha256:hash(bytes)});
    }
  }
  const request = {sourceSha,galleries};
  parseRequest(request);
  return request;
}

async function download(url,headers,get) {
  const response = await get(url,{headers,redirect:'error',signal:AbortSignal.timeout(30000)});
  check(response.status === 200 && response.body,'image_download');
  const chunks = [];
  let size = 0;
  for await (const bytes of response.body) {
    size += bytes.length;
    check(size<=MAX,'image_too_large');
    chunks.push(bytes);
  }
  return Buffer.concat(chunks);
}

export async function loadImages(sha,plan,get=fetch) {
  const loaded = {};
  const cache = new Map();
  for (const [slot,files] of Object.entries(plan)) {
    loaded[slot] = [];
    for (const {name,sha256} of files) {
      if (!cache.has(name)) {
        const path = name.split('-').slice(0,2).join('-')+'/'+name;
        const data = await download('https://api.github.com/repos/krzysztofcal/arcadePlatform/contents/' +
          'docs/play-store-listing/screenshots/'+path+'?ref='+sha,
          {Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github.raw+json'},get);
        validatePng(data);
        cache.set(name,data);
      }
      const bytes = cache.get(name);
      check(hash(bytes) === sha256,'hash_mismatch');
      loaded[slot].push(bytes);
    }
  }
  return loaded;
}

// The API only promises a preview. Never accept a resized/recompressed image as a backup.
export async function backup(dir,old,pass,get=fetch) {
  check(matches(pass,/^[a-f0-9]{64}$/),'backup_key_invalid');
  const tmp = await mkdtemp(join(dir,'private-'));
  const slots = Object.keys(old);
  const manifest = [];
  try {
    for (const slot of slots) {
      await mkdir(join(tmp,slot),{recursive:true});
      for (const [i,image] of old[slot].entries()) {
        const u = new URL(image.url);
        check(u.protocol === 'https:' && !u.username && !u.password && !u.port &&
          /\.(googleusercontent\.com|ggpht\.com)$/.test(u.hostname),'preview_url');
        const bytes = await download(u.href,{},get);
        check(hash(bytes) === image.sha256,'backup_hash_mismatch');
        const magic = bytes.subarray(0,8).toString('hex');
        check(magic === '89504e470d0a1a0a' || magic.startsWith('ffd8ff'),'backup_format');
        const path = slot+'/0'+(i+1)+(magic.startsWith('ff') ? '.jpg' : '.png');
        await writeFile(join(tmp,path),bytes);
        manifest.push(image.sha256+'  '+path);
      }
    }
    await writeFile(join(tmp,'SHA256SUMS'),manifest.length ? manifest.join('\n')+'\n' : '');
    const options = {env:{PATH:process.env.PATH},stdio:['pipe','ignore','pipe']};
    const tar = join(tmp,'previous.tar');
    execFileSync('tar',['-cf',tar,'-C',tmp,'SHA256SUMS',...slots],options);
    execFileSync('gpg',['--homedir',tmp,'--no-options','--batch','--no-symkey-cache','--pinentry-mode','loopback',
      '--passphrase-fd','0','--compress-algo','none','--output',join(dir,'screenshots.tar.gpg'),'--symmetric',tar],
    {...options,input:pass+'\n'});
  } finally {
    await rm(tmp,{recursive:true,force:true});
  }
}
