import { create } from './model.js';

export { create };
export const metadata = {

  name:'Male Character',

  id:'human_male_01',

  icon:'🧍',

  category:'Human Characters',

  background:'#e4eaf3',

  center:[0,.895,0],

  distance:3.85,

  actions:[
   'idle','walk','run',
   'wave','point','look',
   'nod','squat','bow'
  ],

  auto:[
   'idle',
   'idle',
   'walk',
   'walk',
   'walk',
   'run',
   'look',
   'look',
   'wave',
   'nod',
   'point',
   'squat',
   'bow'
  ]

 };
