export { pikachuSprite } from './pikachu';
export { ashSprite } from './ash';
export { mistySprite } from './misty';
export { charizardSprite } from './charizard';
export { squirtleSprite } from './squirtle';
export { bulbasaurSprite } from './bulbasaur';
export { jamesSprite } from './james';
export { jessieSprite } from './jessie';
export { wobbuffetSprite } from './wobbuffet';
export { arbokSprite } from './arbok';
export { weezingSprite } from './weezing';
export { meowthSprite } from './meowth';
export { PIXEL_FONT } from './pixelFont';
export { PALETTES } from './palettes';

import { pikachuSprite } from './pikachu';
import { ashSprite } from './ash';
import { mistySprite } from './misty';
import { charizardSprite } from './charizard';
import { squirtleSprite } from './squirtle';
import { bulbasaurSprite } from './bulbasaur';
import { jamesSprite } from './james';
import { jessieSprite } from './jessie';
import { wobbuffetSprite } from './wobbuffet';
import { arbokSprite } from './arbok';
import { weezingSprite } from './weezing';
import { meowthSprite } from './meowth';

// TODO: Replace string keys with `CharacterName` from ../types once integrated.
export const SPRITE_REGISTRY: Record<string, typeof pikachuSprite> = {
  pikachu: pikachuSprite,
  ash: ashSprite,
  misty: mistySprite,
  charizard: charizardSprite,
  squirtle: squirtleSprite,
  bulbasaur: bulbasaurSprite,
  james: jamesSprite,
  jessie: jessieSprite,
  wobbuffet: wobbuffetSprite,
  arbok: arbokSprite,
  weezing: weezingSprite,
  meowth: meowthSprite,
};
