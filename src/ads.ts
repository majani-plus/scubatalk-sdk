// Counting for ScubaBoard's ads (Siropu Ads Manager). Routes come from the add-on's own script
// (js/siropu/am/core.min.js); see docs/site-map.md. The ads themselves come with the pages: see `parseAds`.
import type { CallOptions, ScubaTalk, WriteOptions } from './client.ts';
import { ScubaTalkError } from './errors.ts';
import { parseAds } from './parse.ts';
import { call, int } from './resources.ts';
import type { Ad } from './types.ts';

/** Builds `db.ads`. */
export function createAds(db: ScubaTalk) {
  const count = async (kind: 'view' | 'click', ad: Ad, fields: Record<string, string>, o?: WriteOptions) => {
    if (!ad.id) throw new ScubaTalkError({ code: 'CONFIG', message: 'ScubaBoard does not count this ad: it has no id' });
    await db.ajax(`/sam-item/${int(ad.id, 'ad')}/track-${kind}`, {
      operation: `ads.track${kind === 'view' ? 'View' : 'Click'}`,
      method: 'POST',
      fields: { position_id: ad.position, ...fields },
      ...call(o),
    });
  };
  return {
    /** The image ads on ScubaBoard's home page. Its own event banners are only there; the rest are also on other pages. */
    home: async (o?: CallOptions): Promise<Ad[]> => parseAds((await db.page('/', { operation: 'ads.home', ...call(o) })).text),
    /**
     * Tell ScubaBoard a person saw this ad, as its website does when an ad scrolls into view. Changes the advertiser's
     * real statistics: send it only for an ad someone really saw, once per showing, and only when `ad.countsViews`.
     */
    trackView: (ad: Ad, o?: WriteOptions) => count('view', ad, {}, o),
    /**
     * Tell ScubaBoard a person opened this ad. `pageUrl`: the ScubaBoard page the ad was on. Same rules as
     * `trackView`, with `ad.countsClicks`.
     */
    trackClick: (ad: Ad, pageUrl: string, o?: WriteOptions) => count('click', ad, { image_url: '', page_url: pageUrl }, o),
  };
}
