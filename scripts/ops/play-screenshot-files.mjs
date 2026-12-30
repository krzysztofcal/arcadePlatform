import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { crc32, inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';

const MAX = 8_000_000;
const MAX_PACK = 64_000_000;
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
  const keys = r && Object.keys(r).sort().join(',');
  check((keys === 'galleries,sourceSha' || keys === 'galleries,originals,sourceSha') &&
    matches(r.sourceSha,/^[a-f0-9]{40}$/) && r.galleries && Object.keys(r.galleries).length,'request_invalid');
  if (Object.hasOwn(r,'originals')) {
    const ref = r.originals;
    check(ref && Object.keys(ref).sort().join(',') === 'sha256,sourceSha' &&
      matches(ref.sourceSha,/^[a-f0-9]{40}$/) && matches(ref.sha256,/^[a-f0-9]{64}$/),'originals_ref_invalid');
  }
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

async function download(url,headers,get,limit=MAX) {
  const response = await get(url,{headers,redirect:'error',signal:AbortSignal.timeout(limit===MAX ? 30000 : 90000)});
  check(response.status === 200 && response.body,'image_download');
  const chunks = [];
  let size = 0;
  for await (const bytes of response.body) {
    size += bytes.length;
    check(size<=limit,'image_too_large');
    chunks.push(bytes);
  }
  return Buffer.concat(chunks);
}

function sourceFile(sha,path,get,limit) {
  return download('https://api.github.com/repos/krzysztofcal/arcadePlatform/contents/' +
    'docs/play-store-listing/screenshots/'+path+'?ref='+sha,
    {Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github.raw+json'},get,limit);
}

export async function loadImages(sha,plan,get=fetch) {
  const loaded = {};
  const cache = new Map();
  for (const [slot,files] of Object.entries(plan)) {
    loaded[slot] = [];
    for (const {name,sha256} of files) {
      if (!cache.has(name)) {
        const path = name.split('-').slice(0,2).join('-')+'/'+name;
        const data = await sourceFile(sha,path,get);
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

function originalExtension(bytes) {
  const magic = bytes.subarray(0,8).toString('hex');
  check(bytes.length<=MAX && (magic === '89504e470d0a1a0a' || magic.startsWith('ffd8ff')),'backup_format');
  return magic.startsWith('ff') ? '.jpg' : '.png';
}

// Local preparation only. One fresh key per pack. No file names, URLs or slot order metadata.
// 12-byte IV, encrypted sequence of uint32-BE lengths and images, 16-byte authentication tag.
export function sealOriginals(images) {
  check(images.length>0 && images.length<=48,'originals_count');
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm',key,iv);
  const parts = [iv];
  let size = iv.length + 16;
  for (const bytes of images) {
    originalExtension(bytes);
    size += 4 + bytes.length;
    check(size<=MAX_PACK,'originals_too_large');
    const length = Buffer.alloc(4);
    length.writeUInt32BE(bytes.length);
    parts.push(cipher.update(length),cipher.update(bytes));
  }
  parts.push(cipher.final(),cipher.getAuthTag());
  return {encrypted:Buffer.concat(parts),key:key.toString('hex')};
}

export async function loadOriginals(ref,get=fetch) {
  const bytes = await sourceFile(ref.sourceSha,'originals.enc',get,MAX_PACK);
  check(bytes.length>32 && hash(bytes)===ref.sha256,'originals_checksum');
  return bytes;
}

export function openOriginals(bytes,key) {
  check(matches(key,/^[a-f0-9]{64}$/),'originals_key_invalid');
  check(bytes.length>32 && bytes.length<=MAX_PACK,'originals_size');
  const cipher = createDecipheriv('aes-256-gcm',Buffer.from(key,'hex'),bytes.subarray(0,12));
  cipher.setAuthTag(bytes.subarray(-16));
  let data;
  try {
    data = Buffer.concat([cipher.update(bytes.subarray(12,-16)),cipher.final()]);
  } catch {
    throw new Error('originals_auth_failed');
  }
  const originals = new Map();
  for (let offset=0, count=0; offset<data.length; count++) {
    check(count<48 && offset+4<=data.length,'originals_format');
    const size = data.readUInt32BE(offset);
    offset += 4;
    check(size>0 && size<=MAX && offset+size<=data.length,'originals_format');
    const image = data.subarray(offset,offset+size);
    originalExtension(image);
    originals.set(hash(image),image);
    offset += size;
  }
  return originals;
}

async function preview(image,get) {
  const u = new URL(image.url);
  check(u.protocol === 'https:' && !u.username && !u.password && !u.port &&
    /\.(googleusercontent\.com|ggpht\.com)$/.test(u.hostname),'preview_url');
  return download(u.href,{},get);
}

// The live inventory alone determines which original bytes belong in the ordered backup.
export async function backup(dir,old,pass,get=fetch,originals) {
  check(matches(pass,/^[a-f0-9]{64}$/),'backup_key_invalid');
  const tmp = await mkdtemp(join(dir,'private-'));
  const slots = Object.keys(old);
  const manifest = [];
  try {
    for (const slot of slots) {
      await mkdir(join(tmp,slot),{recursive:true});
      for (const [i,image] of old[slot].entries()) {
        const bytes = originals ? originals.get(image.sha256) : await preview(image,get);
        check(bytes,'original_missing');
        check(hash(bytes) === image.sha256,'backup_hash_mismatch');
        const path = slot+'/0'+(i+1)+originalExtension(bytes);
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
