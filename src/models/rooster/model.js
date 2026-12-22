import { createSharedAnimal } from '../../shared/animal-factory.js';

export const create = quality => createSharedAnimal('rooster', quality);
