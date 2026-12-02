/**
 * Curated list of simple, familiar English words that kids know.
 * Every word is easy to spell, pronounce, and picture for memorable passphrases.
 */
const RAW_KIDS_WORDS = [
  // Animals
  'dog', 'cat', 'bird', 'fish', 'duck', 'frog', 'bear', 'lion', 'tiger', 'panda',
  'puppy', 'kitten', 'bunny', 'horse', 'sheep', 'goat', 'pig', 'cow', 'deer', 'fox',
  'wolf', 'owl', 'bee', 'ant', 'bug', 'whale', 'shark', 'crab', 'seal', 'turtle',
  'zebra', 'monkey', 'mouse', 'chick', 'goose', 'pony', 'koala', 'otter', 'robin', 'swan',
  'eagle', 'parrot', 'dolphin', 'penguin', 'rabbit', 'hamster', 'giraffe', 'camel', 'hippo', 'snail',

  // Nature & Weather
  'sun', 'moon', 'star', 'sky', 'cloud', 'rain', 'snow', 'wind', 'storm', 'tree',
  'leaf', 'grass', 'flower', 'rose', 'daisy', 'hill', 'rock', 'sand', 'lake', 'river',
  'pond', 'sea', 'wave', 'beach', 'park', 'forest', 'garden', 'seed', 'mud', 'ice',
  'frost', 'rainbow', 'summer', 'winter', 'spring', 'autumn', 'morning', 'night', 'light', 'fire',
  'planet', 'comet', 'island', 'valley', 'meadow', 'pebble', 'acorn', 'branch', 'breeze', 'sunset',

  // Play & Actions
  'play', 'playground', 'swing', 'slide', 'ball', 'kite', 'bike', 'sled', 'skate', 'game',
  'toy', 'doll', 'block', 'puzzle', 'drum', 'bell', 'song', 'music', 'dance', 'jump',
  'run', 'walk', 'skip', 'hop', 'swim', 'fly', 'climb', 'ride', 'draw', 'paint',
  'read', 'write', 'sing', 'laugh', 'smile', 'clap', 'hug', 'hide', 'seek', 'tag',
  'race', 'camp', 'picnic', 'party', 'magic', 'trick', 'dream', 'wish', 'catch', 'throw',
  'kick', 'bounce', 'roll', 'spin', 'splash', 'build', 'make', 'find', 'share', 'help',

  // Food & Drinks
  'apple', 'banana', 'berry', 'cherry', 'grape', 'lemon', 'mango', 'melon', 'orange', 'peach',
  'pear', 'plum', 'corn', 'pea', 'bean', 'carrot', 'potato', 'tomato', 'bread', 'toast',
  'cake', 'pie', 'cookie', 'candy', 'donut', 'muffin', 'waffle', 'pancake', 'pizza', 'pasta',
  'soup', 'salad', 'cheese', 'butter', 'egg', 'milk', 'juice', 'water', 'tea', 'cocoa',
  'honey', 'jam', 'sugar', 'rice', 'snack', 'lunch', 'dinner', 'popcorn', 'pretzel', 'yogurt',

  // Colors & Kid-Friendly Adjectives
  'red', 'blue', 'green', 'yellow', 'pink', 'purple', 'white', 'black', 'brown', 'gray',
  'gold', 'silver', 'bright', 'sunny', 'happy', 'funny', 'silly', 'kind', 'sweet', 'nice',
  'good', 'cool', 'warm', 'cold', 'soft', 'fast', 'slow', 'big', 'small', 'tall',
  'short', 'tiny', 'giant', 'new', 'old', 'clean', 'fresh', 'smart', 'brave', 'lucky',
  'calm', 'quiet', 'loud', 'busy', 'cozy', 'super', 'neat', 'cute', 'jolly', 'merry',

  // Everyday Places & Things
  'home', 'house', 'room', 'bed', 'chair', 'table', 'desk', 'lamp', 'door', 'window',
  'clock', 'book', 'page', 'pen', 'pencil', 'paper', 'crayon', 'ruler', 'bag', 'box',
  'cup', 'mug', 'bowl', 'plate', 'spoon', 'fork', 'hat', 'cap', 'coat', 'shoe',
  'boot', 'sock', 'shirt', 'scarf', 'glove', 'ring', 'watch', 'key', 'coin', 'map',
  'flag', 'tent', 'boat', 'ship', 'car', 'bus', 'van', 'truck', 'train', 'plane',
  'rocket', 'wheel', 'bridge', 'road', 'path', 'town', 'city', 'farm', 'barn', 'zoo',
  'shop', 'store', 'school', 'class', 'library', 'castle', 'tower', 'robot', 'crown', 'shell',

  // Simple Everyday Words & Characters
  'the', 'and', 'for', 'with', 'over', 'under', 'near', 'into', 'from', 'here',
  'there', 'up', 'down', 'out', 'back', 'top', 'side', 'way', 'day', 'time',
  'year', 'week', 'best', 'more', 'fun', 'joy', 'love', 'friend', 'buddy', 'team',
  'hero', 'king', 'queen', 'prince', 'fairy', 'pirate', 'knight', 'pilot', 'chef', 'baker',
  'artist', 'wizard', 'dragon', 'unicorn', 'mermaid', 'astronaut', 'captain', 'explorer', 'starfish', 'treasure',
] as const;

export const KIDS_WORDS: readonly string[] = Array.from(new Set(RAW_KIDS_WORDS));
