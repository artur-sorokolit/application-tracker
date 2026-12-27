import { Hono } from 'hono';
import { decodeBase64 } from 'hono/utils/encode';
import { CLIENT_ASSETS } from '../../generated/clientAssets';
import type { TrackerEnv } from '../trackerEnv';

const CONTENT_TYPES = {
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  woff2: 'font/woff2',
} as const;

export const assetRoutes = () =>
  new Hono<TrackerEnv>().get('/:name', (c, next) => {
    const asset = CLIENT_ASSETS.find(({ name }) => name === c.req.param('name'));
    return asset
      ? c.body(decodeBase64(asset.base64), 200, {
          'Content-Type': CONTENT_TYPES[asset.kind],
          'Cache-Control': 'private, max-age=31536000, immutable',
        })
      : next();
  });
