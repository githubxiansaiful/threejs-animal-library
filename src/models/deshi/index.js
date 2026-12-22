import { create } from './model.js';

export { create };
export const metadata = {
  name:'Deshi Cat',
  id:'animal_cat_02',
  icon:'🐈',
  category:'Domestic Animals',
  background:'#fff0dc',
  center:[-.13,.84,0],
  distance:4.5,
  actions:[
   'idle','walk','run',
   'sit','sleep','groom',
   'meow','stretch','look'
  ],
  auto:[
   'walk','idle','look','sit',
   'groom','sleep','meow','stretch'
  ]
 };
