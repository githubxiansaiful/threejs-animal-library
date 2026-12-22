import { create } from './model.js';

export { create };
export const metadata = {
  name:'Deshi Rooster',
  id:'animal_rooster_01',
  icon:'🐓',
  category:'Farm Animals',
  background:'#fff0dc',
  center:[-.2,1.02,0],
  distance:4.65,
  actions:[
   'idle','walk','run',
   'peck','drink','rest',
   'crow','flap','look'
  ],
  auto:[
   'walk','idle','peck','peck',
   'look','crow','flap','rest'
  ]
 };
