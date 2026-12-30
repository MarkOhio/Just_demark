import type { Media, Project, Release, Review } from './types';
import type { Social } from './api';

export interface SeedExtras { media: Media[]; releases: Release[]; reviews: Review[] }
/** Data handed to the first render: filled at build time (server) and read from the page (browser) so both render identically. */
export const seed: { projects: Project[]; extras: Record<string, SeedExtras>; socials: Social[] } = { projects: [], extras: {}, socials: [] };
