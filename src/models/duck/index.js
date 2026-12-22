import { create } from './model.js';

export { create };
export const metadata = {
  name:'Mallard Duck',
  id:'animal_duck_01',
  icon:'🦆',
  category:'Farm Animals',
  background:'#e1f1e9',
  center:[-.08,1.03,0],
  distance:4.55,

  actions:[
   'idle','walk','run',
   'peck','drink','rest',
   'quack','flap','look'
  ],

  auto:[
   'idle',
   'walk',
   'walk',
   'peck',
   'peck',
   'drink',
   'look',
   'rest',
   'quack',
   'flap'
  ]
 };
