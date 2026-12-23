/** The site uses TypeScript 7, which has no JavaScript API. Tools that read types get version 5 in its place. Import this first. */
import Module from 'node:module';
const M = Module as unknown as { _resolveFilename: (request: string, ...rest: unknown[]) => string };
const resolve = M._resolveFilename;
M._resolveFilename = function (this: unknown, request: string, ...rest: unknown[]) {
  return resolve.call(this, request === 'typescript' ? 'typescript-5' : request, ...rest);
};
