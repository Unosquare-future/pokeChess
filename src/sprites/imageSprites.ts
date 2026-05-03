const IMAGE_SPRITE_PATHS: Record<string, string> = {
  pikachu: '/sprites/pikachu.png',
  charizard: '/sprites/charizard.png',
  squirtle: '/sprites/squirtle.png',
  bulbasaur: '/sprites/bulbasaur.png',
  ash: '/sprites/ash.png',
  misty: '/sprites/misty.png',
  wobbuffet: '/sprites/wobbuffet.png',
  arbok: '/sprites/arbok.png',
  weezing: '/sprites/weezing.png',
  meowth: '/sprites/meowth.png',
  james: '/sprites/james.png',
  jessie: '/sprites/jessie.png',
};

const loadedImages = new Map<string, HTMLImageElement>();
let loaded = false;

export function loadImageSprites(): Promise<void> {
  const loadPromises = Object.entries(IMAGE_SPRITE_PATHS).map(([character, path]) => {
    return new Promise<void>((resolve) => {
      const image = new Image();

      image.onload = () => {
        loadedImages.set(character, image);
        resolve();
      };

      image.onerror = () => {
        console.warn(`Failed to load image sprite for ${character}: ${path}`);
        resolve();
      };

      image.src = path;
    });
  });

  return Promise.allSettled(loadPromises).then(() => {
    loaded = true;
  });
}

export function getImageSprite(character: string): HTMLImageElement | null {
  return loadedImages.get(character.toLowerCase()) ?? null;
}

export function areImageSpritesLoaded(): boolean {
  return loaded;
}
