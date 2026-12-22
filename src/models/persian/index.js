import { create } from './model.js';

export { create };
export const metadata = {
  name:'Persian Cat',
  id:'animal_cat_01',
  icon:'🐱',
  category:'Domestic Animals',
  background:'#e9eef5',
  center:[-.13,.84,0],
  distance:4.55,
  actions:[
   'idle','walk','run',
   'sit','sleep','groom',
   'meow','stretch','look'
  ],
  auto:[
   'idle','walk','groom',
   'sit','sleep','look','stretch'
  ]
 };
