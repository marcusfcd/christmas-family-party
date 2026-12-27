// Registry linking catalogue ids to mini-game classes.
import * as A from './arena.js'; import * as R from './race.js'; import * as T from './station.js';
import { MINIS, FINALE } from './data.js';
export const CLS = { snowball: A.Snowball, kart: R.Kart, wrap: T.Wrap, skate: A.Skate, tower: T.Tower, delivery: A.Delivery, hockey: A.Hockey, reindeer: R.Reindeer, catch: A.Catch, dinner: A.Dinner, canes: A.Canes, snowboard: R.Snowboard, decorate: T.Decorate, chimney: R.Chimney, memory: T.Memory, obstacle: R.Obstacle, fishing: T.Fishing, sled: R.Sled, trivia: T.Trivia, defend: A.Defend, bowling: T.Bowling, snowman: A.SnowmanGame, treasure: A.Treasure, maze: A.Maze, dodgeball: A.Dodgeball, finale: R.Finale };
export const defOf = id => id === 'finale' ? FINALE : MINIS.find(m => m.id === id);
