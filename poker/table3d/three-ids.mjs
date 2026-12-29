import { readFile } from 'node:fs/promises';

/** three.js names its objects with Math.random(); the security scan of the repository asks for a real random source. */
export const threeIds = () => ({
  name: 'three-ids',
  setup(b) {
    b.onLoad({ filter: /three\.core\.js$/ }, async ({ path }) => {
      const text = await readFile(path, 'utf8'), out = text.replaceAll('Math.random() * 0xffffffff | 0', 'crypto.getRandomValues( new Int32Array( 1 ) )[ 0 ]');
      if (out === text) throw new Error('three.js names its objects in another way now');
      return { contents: out, loader: 'js' };
    });
  }
});
