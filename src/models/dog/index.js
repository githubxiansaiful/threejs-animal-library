import { create } from './model.js';

export { create };
export const metadata = {

  name:'Deshi Village Dog',

  id:'animal_dog_01',

  icon:'🐕',

  category:'Domestic Animals',

  background:'#f5e8d5',

  center:[-.075,.64,0],

  distance:3.56,

  actions:[
   'idle','walk','run',
   'sit','sleep','sniff',
   'bark','wag','look'
  ],

  auto:[
   'idle',
   'idle',
   'walk',
   'walk',
   'run',
   'sit',
   'sniff',
   'sniff',
   'look',
   'wag',
   'bark',
   'sleep'
  ]

 };
