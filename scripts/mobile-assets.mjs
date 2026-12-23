// Generate responsive WebP renditions from the two original artworks.
import sharp from "sharp";
import {mkdir} from "node:fs/promises";
await mkdir("public/art-v1",{recursive:true});
const render=(image,name,width,quality=76)=>image.resize({width}).webp({quality,effort:5}).toFile("public/art-v1/"+name+"-"+width+".webp");
for(const width of [480,800,1120]){
  // The phone layout shows the rightmost 100vw of a 61vw-high landscape.
  await render(sharp("public/valley.webp").extract({left:985,top:0,width:1187,height:724}),"hills",width);
}
for(const width of [1440,1920])await render(sharp("public/valley.webp"),"valley",width,80);
for(let i=0;i<4;i++){
  for(const width of [360,600,768]){
    await render(sharp("public/portraits.webp").extract({left:i%2*768,top:Math.floor(i/2)*512,width:768,height:512}),"portrait"+i,width,80);
  }
}
