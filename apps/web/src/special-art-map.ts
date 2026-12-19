import type {Gem} from '@diamond/shared';
export type Special=NonNullable<Gem['special']>;
/** Atlas rows follow the engine's six kinds: violet, blue, red, yellow, green, orange. */
export const specialArtColors=['violet','blue','red','yellow','green','orange'] as const;
/** Preserve all game rules: 4 → laser, 5 → bomb, 6+ → nova; crossings use burst. */
export function specialArtTier(type:Special):0|1|2{return type==='nova'?2:type==='bomb'||type==='burst'?1:0}
