import { create } from './model.js';

export { create };
export const metadata = {
  name:'Dairy Cow',
  id:'animal_cow_01',
  icon:'🐄',
  category:'Farm Animals',
  background:'#e2f0e6',
  center:[.21,.89,0],
  distance:4.79,
  actions:[
   'idle','walk','run',
   'graze','drink','rest',
   'stand','moo','look'
  ],
  auto:[
   'idle','walk','graze',
   'graze','look','rest','moo'
  ]
 };
