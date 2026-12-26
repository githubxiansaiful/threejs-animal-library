import { create as createChild } from '../child/model.js';

import { styleGirl } from './style.js';

export function create(quality = 'High') {
 const girl = createChild(quality, {
  skin: 0xe4aa7d,
  hair: 0x241a20,
  shirt: 0xed9bc6,
  trim: 0xd878aa,
  style: styleGirl,
  name: 'human_girl_12_01'
 });
 let active = 'girl-classic';
 const outfits = [
  {id:'girl-classic',name:'Pink Tee & Navy Pinafore',detail:'Pink long sleeve tee with a dotted navy pinafore, bow and hair clip'},
  {id:'girl-bunny',name:'Lime Graphic Tee',detail:'Lime bunny tee, denim shorts & sneakers'},
  {id:'girl-suit',name:'Formal Navy Suit',detail:'Navy blazer, white shirt, bow tie & shades'},
  {id:'girl-elephant',name:'Teal Elephant Shirt',detail:'Elephant print shirt, white shorts & shades'}
 ];
 function setOutfit(id) {
  const mapped = {
   'girl-classic':'classic',
   'girl-bunny':'bunny-tee',
   'girl-suit':'navy-suit',
   'girl-elephant':'elephant-shirt'
  }[id];
  if (!mapped) return;
  girl.setOutfit(mapped);
  active = id;
 }
 setOutfit(active);
 return {
  ...girl, outfits, setOutfit,
  get animation(){return girl.animation;},
  get velocity(){return girl.velocity;},
  get outfit(){return active;}
 };
}
