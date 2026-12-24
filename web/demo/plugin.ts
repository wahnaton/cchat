import type { Plugin } from 'vite'

export const demoLocation: Plugin = {
  name: 'demo-location',
  transformIndexHtml: () => [
    {
      tag: 'script',
      attrs: { type: 'module', src: '/demo/location.ts' },
      injectTo: 'head-prepend',
    },
  ],
}
