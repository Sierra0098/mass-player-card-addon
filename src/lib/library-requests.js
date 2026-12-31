import { askAsUser } from './mass-user.js';

const DEFAULT_LIMIT = 25;
const DEFAULT_ORDER = 'name';

const serverAddresses = new Map();

/**
 * The actions `get_library` and `search` of Home Assistant cannot be limited to some sources. These
 * two ask Music Assistant itself and answer in the same format.
 */
export async function getLibraryOfSources({ username, entryId, sources, data }) {
  const [items, address] = await Promise.all([
    loadLibrary({ username, entryId, sources, data }),
    getServerAddress(entryId),
  ]);
  return { items: items.map((item) => toItem(item, address)) };
}

export async function searchSources({ username, entryId, sources, data }) {
  const { name, limit = DEFAULT_LIMIT, library_only: libraryOnly } = data;
  const address = await getServerAddress(entryId);
  const online = libraryOnly
    ? {}
    : askAsUser(username, entryId, 'music/search', {
        search_query: name,
        media_types: data.media_type,
        limit,
        providers: sources,
      });

  const lists = data.media_type.map(async (type) => {
    const key = type === 'radio' ? type : `${type}s`;
    const own = await loadLibrary({
      username,
      entryId,
      sources,
      data: { media_type: type, search: name, limit },
    });
    const ownIds = new Set(
      own.flatMap((item) => item.provider_mappings.map(({ item_id: id }) => id)),
    );
    const others = ((await online)[key] ?? []).filter((item) => !ownIds.has(item.item_id));
    return [key, [...own, ...others].map((item) => toItem(item, address))];
  });
  return Object.fromEntries(await Promise.all(lists));
}

function loadLibrary({ username, entryId, sources, data }) {
  const { media_type: type, favorite, search, limit = DEFAULT_LIMIT, offset = 0 } = data;
  return askAsUser(username, entryId, `music/${type}s/library_items`, {
    favorite,
    search,
    limit,
    offset,
    order_by: data.order_by ?? DEFAULT_ORDER,
    provider: sources,
  });
}

function getServerAddress(entryId) {
  if (!serverAddresses.has(entryId)) {
    const request = askAsUser(undefined, entryId, 'info').then((info) => info.base_url);
    request.catch(() => serverAddresses.delete(entryId));
    serverAddresses.set(entryId, request);
  }
  return serverAddresses.get(entryId);
}

function toItem(item, address) {
  return {
    media_type: item.media_type,
    uri: item.uri,
    name: item.name,
    version: item.version,
    image: coverOf(item, address),
    favorite: item.favorite,
    explicit: item.metadata?.explicit,
    ...(item.artists && { artists: item.artists.map((artist) => toItem(artist, address)) }),
    ...(item.album && { album: toItem(item.album, address) }),
  };
}

function coverOf(item, address) {
  const images = [item.image, ...(item.metadata?.images ?? [])];
  const image = images.find((candidate) => candidate?.type === 'thumb');
  if (!image) return item.album ? coverOf(item.album, address) : null;
  if (image.remotely_accessible) return image.path;
  return image.proxy_id ? `${address}/imageproxy/${image.proxy_id}?size=0` : null;
}
