// Selects the image discovery provider behind one interface (search, count, detail, thumbnail).
import path from 'node:path';
import { config } from './config.js';
import * as openverse from './openverse.js';
import * as fixture from './fixture.js';

const impl = config.provider === 'fixture' ? fixture : openverse;
export const PROVIDER = impl.PROVIDER;
export const { search, count, detail, thumbnail } = impl;
export const { ProviderError, licenseLabel, commercialOk, CATEGORIES, normalise } = openverse;
export const providerName = (key) => (key === openverse.PROVIDER.key ? openverse.PROVIDER.name : key === fixture.PROVIDER.key ? fixture.PROVIDER.name : key);
export const cachedThumbFile = (key, pid) => path.join(config.dataDir, 'cache', `${key === 'openverse' ? 'ov' : key}_${String(pid).replace(/[^a-zA-Z0-9-]/g, '')}`);
