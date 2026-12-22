
const catalogue=[
["Agriculture","Wheat",4],["Agriculture","Apples",5],["Agriculture","Grapes",6],["Agriculture","Cheese",10],["Agriculture","Honey",14],["Agriculture","Olive Oil",18],["Agriculture","Coffee",28],["Agriculture","Saffron",85],
["Raw materials","Clay",5],["Raw materials","Timber",8],["Raw materials","Coal",10],["Raw materials","Copper",16],["Raw materials","Iron",24],["Raw materials","Tin",30],["Raw materials","Silver",85],["Raw materials","Gold Ingot",250],
["Textiles","Linen",8],["Textiles","Wool",12],["Textiles","Cotton",16],["Textiles","Leather",24],["Textiles","Dyed Cloth",32],["Textiles","Silk",65],["Textiles","Velvet",110],["Textiles","Golden Brocade",220],
["Manufactured goods","Rope",8],["Manufactured goods","Pottery",20],["Manufactured goods","Glassware",25],["Manufactured goods","Iron Tools",35],["Manufactured goods","Porcelain",65],["Manufactured goods","Fine Sword",110],["Manufactured goods","Armor",180],["Manufactured goods","Tapestry",300],
["Luxury goods","Incense",18],["Luxury goods","Fine Wine",35],["Luxury goods","Perfume",45],["Luxury goods","Ivory Carving",85],["Luxury goods","Amber",120],["Luxury goods","Pearls",180],["Luxury goods","Ruby",350],["Luxury goods","Diamond",750],
["Antiquities","Ancient Coin",45],["Antiquities","Fossil",60],["Antiquities","Ancient Scroll",120],["Antiquities","Ornate Chalice",180],["Antiquities","Ceremonial Dagger",280],["Antiquities","Ancient Statuette",450],["Antiquities","Jeweled Crown",1000],["Antiquities","Royal Scepter",2200]];
const ink="#29251e";
function painter(c){let x=c.getContext("2d");x.imageSmoothingEnabled=false;x.clearRect(0,0,c.width,c.height);return {
 r:(a,b,w,h,color)=>{x.fillStyle=color;x.fillRect(a,b,w,h)},
 p:(points,color)=>{ // rasterize polygon at pixel centers, no antialiasing
 let minX=Math.floor(Math.min(...points.map(q=>q[0]))),maxX=Math.ceil(Math.max(...points.map(q=>q[0]))),minY=Math.floor(Math.min(...points.map(q=>q[1]))),maxY=Math.ceil(Math.max(...points.map(q=>q[1])));x.fillStyle=color;
 for(let j=minY;j<maxY;j++)for(let i=minX;i<maxX;i++){let inside=false;for(let a=0,b=points.length-1;a<points.length;b=a++){let [u,v]=points[a],[s,t]=points[b];if((v>j+.5)!=(t>j+.5)&&(i+.5<(s-u)*(j+.5-v)/(t-v)+u))inside=!inside}if(inside)x.fillRect(i,j,1,1)}
 },
 e:(a,b,w,h,col)=>{x.fillStyle=col;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(((i+.5-w/2)/(w/2))**2+((j+.5-h/2)/(h/2))**2<=1)x.fillRect(a+i,b+j,1,1)},
 l:(a,b,u,v,col,w=1)=>{let dx=Math.abs(u-a),dy=-Math.abs(v-b),sx=a<u?1:-1,sy=b<v?1:-1,err=dx+dy;x.fillStyle=col;while(true){x.fillRect(a,b,w,w);if(a===u&&b===v)break;let e=2*err;if(e>=dy){err+=dy;a+=sx}if(e<=dx){err+=dx;b+=sy}}}
}}
function commodity(c,name){const {r,p,e,l}=painter(c);const shadow=()=>e(3,26,26,4,"#14171170");shadow();
 const oval=(x,y,w,h,a,b,d)=>{e(x,y,w,h,ink);e(x+1,y+1,w-2,h-2,a);e(x+2,y+2,Math.floor(w*.5),Math.floor(h*.4),b);e(x+Math.floor(w*.55),y+Math.floor(h*.6),Math.floor(w*.3),Math.floor(h*.25),d)};
 const sack=(color,hi,label)=>{p([[9,7],[23,7],[21,12],[26,22],[24,27],[7,27],[5,22],[10,12]],ink);p([[11,9],[21,9],[19,13],[24,22],[22,25],[9,25],[7,22],[12,13]],color);p([[11,14],[14,14],[12,23],[8,22]],hi);r(10,11,12,2,"#8e6e3b");r(11,17,10,6,"#d7b78a");label()};
 const bottle=(body,hi,cap,lab)=>{p([[13,4],[19,4],[19,11],[24,17],[24,26],[21,28],[11,28],[8,26],[8,17],[13,11]],ink);r(14,5,4,7,cap);p([[14,12],[18,12],[22,17],[22,25],[20,26],[12,26],[10,25],[10,17]],body);r(11,17,2,7,hi);r(13,4,6,3,cap);if(lab){r(12,19,8,5,"#d8c198");r(14,21,4,1,lab)}};
 const ingot=(a,b,d)=>{p([[5,13],[20,8],[28,15],[26,23],[12,27],[4,21]],ink);p([[7,14],[20,10],[26,15],[13,19]],b);p([[5,16],[13,20],[13,25],[6,21]],a);p([[14,20],[26,16],[25,22],[14,25]],d);l(9,14,19,11,b);r(15,15,5,1,a)};
 const cloth=(a,b,d,pattern=false)=>{p([[5,8],[23,6],[27,11],[26,24],[21,27],[5,25],[3,20]],ink);p([[6,9],[23,8],[25,12],[22,16],[5,17]],b);p([[5,18],[22,17],[25,13],[25,23],[21,25],[5,23]],a);l(6,20,21,20,d);l(6,23,20,24,d);if(pattern){for(let i=7;i<22;i+=4){r(i,10,2,2,"#e6c17a");r(i+1,12,2,2,"#c59952");r(i,18,2,2,"#e6c17a")}}};
 const jug=(a,b,d,porcelain=false)=>{p([[11,5],[21,5],[21,8],[19,10],[19,12],[25,17],[25,24],[21,28],[10,28],[6,24],[6,17],[12,12],[12,9],[10,8]],ink);p([[12,7],[20,7],[17,11],[18,13],[23,18],[23,23],[20,26],[11,26],[8,23],[8,18],[14,13],[14,10]],a);r(10,18,3,6,b);r(11,8,9,2,d);r(10,25,10,1,d);if(porcelain){for(let i=10;i<22;i+=4){r(i,17,2,2,"#385d83");r(i+1,20,2,2,"#385d83")}r(9,23,13,1,"#385d83")}else{l(9,17,22,17,d);l(9,23,22,23,d)}};
 const gem=(a,b,d)=>{p([[8,6],[24,6],[29,14],[16,28],[3,14]],ink);p([[9,8],[23,8],[26,13],[6,13]],b);p([[6,15],[13,15],[16,25]],a);p([[15,15],[25,15],[17,25]],d);p([[11,9],[20,9],[22,13],[10,13]],a);r(10,9,5,1,"#fff0dd")};
 switch(name){
 case "Wheat":for(let i=0;i<6;i++){let x=7+i*3,y=3+(i%3)*2;l(16,28,x,y,"#99733b");for(let k=0;k<4;k++){let yy=y+k*3;e(x-2,yy,3,4,"#d8ae50");e(x+1,yy-1,3,4,"#f0cc72")}}r(11,22,10,3,"#9d5334");break;
 case "Apples":oval(3,12,15,14,"#b83b35","#ee7654","#6a292a");oval(14,10,15,16,"#c64b36","#f18c59","#7d2d29");r(10,10,2,5,"#66462e");r(20,7,2,5,"#66462e");p([[22,9],[27,6],[28,9],[24,11]],"#819653");break;
 case "Grapes":l(16,8,19,3,"#8c7141",2);p([[17,7],[8,3],[5,8],[13,11]],"#749453");for(let [x,y] of [[8,8],[15,7],[21,10],[5,15],[12,14],[19,16],[10,21],[16,22],[13,25]])oval(x,y,8,8,"#755089","#c09bc1","#4e355f");break;
 case "Cheese":p([[4,15],[24,6],[29,19],[29,25],[4,26]],ink);p([[6,15],[23,8],[27,18],[6,20]],"#f0ca65");p([[6,21],[27,20],[27,24],[6,24]],"#b97a36");e(15,12,5,4,"#b58b45");e(9,16,4,2,"#a6743a");e(22,15,3,3,"#bc934c");break;
 case "Honey":jug("#ba772b","#f3c65c","#754a24");r(9,5,14,4,"#bca872");r(13,17,6,5,"#f0c15b");r(15,18,2,3,"#8a521c");break;
 case "Olive Oil":bottle("#89934c","#c9d36f","#c79c54","#5a743b");break;
 case "Coffee":sack("#956745","#c3a173",()=>{e(13,17,3,5,"#603c2b");e(17,18,3,5,"#603c2b");l(14,18,14,21,"#b18a61")});break;
 case "Saffron":r(6,20,20,5,"#6b4b33");p([[5,19],[12,14],[16,8],[27,19],[25,23],[7,23]],"#b0472f");for(let i=0;i<13;i++)l(7+(i*7)%19,18+(i%4),11+(i*3)%14,8+(i*5)%10,i%2?"#ed7540":"#7e292a");break;
 case "Clay":p([[3,20],[7,13],[15,9],[25,12],[29,21],[24,26],[8,27]],ink);p([[5,20],[9,14],[15,11],[24,13],[27,20],[22,24],[9,25]],"#a96b4d");p([[9,14],[15,12],[23,14],[17,18],[8,19]],"#cb8b68");l(16,18,23,21,"#754833");break;
 case "Timber":for(let j=0;j<3;j++){let x=3+j*2,y=9+j*5;p([[x,y],[x+17,y-3],[x+24,y+2],[x+24,y+8],[x+6,y+11],[x,y+7]],ink);p([[x+1,y+1],[x+17,y-1],[x+23,y+3],[x+6,y+6]],"#98633b");l(x+7,y+3,x+19,y,"#bf8951");oval(x,y+1,9,9,"#be8b52","#e1b775","#84512f")}break;
 case "Coal":for(let j=0;j<4;j++){let x=[3,16,10,19][j],y=[17,15,7,20][j];p([[x,y+4],[x+4,y],[x+10,y+2],[x+11,y+8],[x+6,y+11],[x,y+9]],ink);p([[x+1,y+4],[x+4,y+1],[x+9,y+3],[x+8,y+6],[x+3,y+7]],"#53575b");p([[x+2,y+8],[x+8,y+6],[x+10,y+8],[x+6,y+10]],"#35383b")}break;
 case "Copper":ingot("#9f5840","#eaa176","#b7714e");break;
 case "Iron":ingot("#596363","#9ba8a6","#717f7e");break;
 case "Tin":ingot("#737d7d","#c7d1c7","#9ca49a");break;
 case "Silver":ingot("#899da6","#e4f0e4","#a4b9be");break;
 case "Gold Ingot":ingot("#b47926","#ffe18b","#e0a93f");break;
 case "Linen":cloth("#bcb59b","#e6dcc1","#96917b");break;
 case "Wool":for(let i=0;i<5;i++)oval(5+i%3*6,9+Math.floor(i/3)*8,13,13,"#ccc7ae","#eee5cb","#a69f86");l(7,24,23,9,"#9b7551");break;
 case "Cotton":for(let i=0;i<4;i++)oval(5+i%2*11,8+Math.floor(i/2)*10,13,13,"#d4d7bf","#f5f2da","#acb09c");l(7,25,25,24,"#7c6942");break;
 case "Leather":p([[3,8],[10,5],[14,9],[20,7],[26,5],[29,12],[24,16],[29,24],[22,28],[16,24],[10,28],[4,24],[7,17]],ink);p([[5,9],[10,7],[14,11],[23,8],[26,11],[22,16],[26,23],[22,26],[16,22],[10,26],[6,23],[9,17]],"#965639");p([[9,12],[16,12],[23,10],[20,16],[13,17]],"#bb7b50");l(11,21,21,22,"#713d2b");break;
 case "Dyed Cloth":cloth("#395a87","#7193bb","#273e60");break;
 case "Silk":cloth("#a34750","#e5898e","#6b303e");l(7,10,18,9,"#f6adb0");break;
 case "Velvet":cloth("#583566","#9c669c","#3c2648");break;
 case "Golden Brocade":cloth("#8c513a","#bc8650","#e0bc75",true);break;
 case "Rope":for(let y=7;y<22;y+=4){e(4,y,24,10,ink);e(5,y+1,22,8,"#b18a54");e(10,y+2,12,5,"#5f482e");for(let x=7;x<25;x+=4)l(x,y+3,x+2,y+5,"#dfb77b")}l(23,22,28,28,"#b18a54",2);break;
 case "Pottery":jug("#b66f4e","#dc9872","#784431");break;
 case "Glassware":p([[6,6],[26,6],[24,17],[20,21],[18,21],[18,26],[23,27],[23,29],[9,29],[9,27],[14,26],[14,21],[10,19],[7,15]],ink);p([[8,8],[24,8],[22,16],[19,19],[13,19],[9,15]],"#70a8a5");l(10,9,11,15,"#d6ece0");r(15,20,2,7,"#abd0c7");r(11,27,10,1,"#abd0c7");break;
 case "Iron Tools":l(6,25,23,8,ink,4);l(7,24,23,8,"#9d7149",2);p([[12,6],[21,3],[29,10],[25,14],[19,10],[15,13],[10,10]],ink);p([[13,7],[21,5],[27,10],[25,12],[19,8],[15,11]],"#919d9b");l(23,26,9,14,"#805938",2);r(4,11,9,4,"#aab1a9");break;
 case "Porcelain":jug("#e0ddce","#fff3d9","#7693aa",true);break;
 case "Fine Sword":p([[26,3],[29,3],[28,10],[13,24],[9,20]],ink);p([[26,5],[27,6],[26,9],[12,22],[11,20]],"#cdd8d4");l(24,8,13,19,"#849ca3");l(7,17,16,26,"#b28a4f",2);l(11,22,5,28,"#8e533a",3);r(4,28,4,2,"#d3ad61");break;
 case "Armor":p([[9,4],[14,7],[18,7],[23,4],[29,9],[26,16],[25,27],[7,27],[6,16],[3,9]],ink);p([[10,7],[15,10],[17,10],[22,7],[27,10],[24,15],[23,25],[9,25],[8,15],[5,10]],"#8d9a98");p([[10,9],[15,11],[15,23],[10,22],[9,14]],"#c6d1c8");p([[17,12],[23,9],[23,22],[17,24]],"#697a7a");l(8,18,23,18,"#414c4e");r(14,18,4,4,"#b79b5a");break;
 case "Tapestry":r(4,4,24,3,"#a17c48");r(6,7,20,20,ink);r(7,8,18,18,"#7b3946");r(9,10,14,14,"#b18652");r(10,11,12,12,"#3f6057");p([[16,12],[21,17],[16,22],[11,17]],"#edc67d");for(let i=7;i<26;i+=3)r(i,27,2,2,"#c5a464");break;
 case "Incense":r(5,22,22,5,ink);r(6,23,20,3,"#a57145");for(let i=0;i<3;i++){l(8+i*6,23,6+i*7,7,"#aa6c3b");r(6+i*7,6,2,2,"#ed8050");l(7+i*7,4,10+i*6,2,"#9da6a0")}break;
 case "Fine Wine":bottle("#623940","#9b575e","#b9a06b","#8a4145");break;
 case "Perfume":p([[12,4],[20,4],[20,10],[25,15],[27,24],[23,28],[9,28],[5,24],[7,15],[12,10]],ink);r(13,4,6,5,"#d7b86a");p([[13,11],[19,11],[23,16],[25,23],[22,26],[10,26],[7,23],[9,16]],"#42797f");p([[9,16],[12,14],[12,24],[9,23]],"#a6d4cc");r(13,18,7,6,"#ceac71");r(15,20,3,2,"#72594a");break;
 case "Ivory Carving":p([[7,25],[6,19],[10,13],[13,6],[18,4],[22,7],[20,12],[25,16],[26,23],[22,28],[9,28]],ink);p([[9,24],[8,19],[12,14],[15,7],[18,6],[20,8],[18,12],[23,17],[24,22],[21,26],[11,26]],"#d7cfad");p([[15,8],[18,7],[18,10],[15,12],[12,18],[10,21],[11,24],[14,24],[16,18],[20,17],[18,14]],"#f4e9cf");r(18,9,1,1,"#78684b");break;
 case "Amber":gem("#b66b2b","#f1aa48","#a34f24");r(15,15,3,4,"#754123");l(13,15,18,21,"#754123");break;
 case "Pearls":for(let i=0;i<10;i++){let x=[4,7,12,18,23,23,18,12,7,4][i],y=[9,5,4,4,7,16,21,22,19,15][i];oval(x,y,6,7,"#c9c4ad","#fff4d9","#929d98")}break;
 case "Ruby":gem("#c33e52","#f78887","#812a46");break;
 case "Diamond":gem("#a7d1d5","#e8fbef","#649ba9");break;
 case "Ancient Coin":oval(5,5,23,23,"#a48246","#d9b872","#795933");e(9,9,15,15,"#9b7a42");p([[15,10],[19,11],[20,15],[18,18],[21,22],[11,22],[14,17],[13,14]],"#d4b16b");break;
 case "Fossil":p([[4,13],[12,6],[24,8],[29,18],[23,27],[8,26],[3,20]],ink);p([[6,14],[13,8],[23,10],[27,18],[22,25],[9,24],[5,19]],"#82775e");e(8,10,16,14,"#cabc92");e(11,12,12,10,"#82775e");e(13,13,8,7,"#cabc92");e(15,15,4,3,"#82775e");l(10,22,16,17,"#cabc92");break;
 case "Ancient Scroll":p([[5,7],[26,7],[24,13],[25,25],[7,25],[8,13]],ink);r(8,8,16,17,"#d5b87a");r(10,9,12,14,"#ecce91");r(6,5,20,4,"#8e6137");r(5,24,22,4,"#8e6137");for(let i=0;i<4;i++)r(12,12+i*3,8-i%2*3,1,"#89683d");break;
 case "Ornate Chalice":p([[7,5],[25,5],[24,14],[20,19],[18,20],[18,25],[24,26],[24,29],[8,29],[8,26],[14,25],[14,20],[12,19],[8,14]],ink);p([[9,7],[23,7],[22,14],[18,18],[14,18],[10,14]],"#d9a64b");r(10,7,3,6,"#ffda82");r(15,18,2,8,"#d8a94f");r(10,27,12,1,"#e8bc61");r(14,11,4,4,"#ae4151");r(15,11,1,2,"#f78b77");break;
 case "Ceremonial Dagger":p([[24,3],[29,2],[28,9],[16,22],[10,17]],ink);p([[25,5],[27,4],[26,9],[14,20],[12,17]],"#d2d6c7");l(24,7,15,17,"#a5a6a0");l(8,16,17,24,"#e4b967",2);l(12,21,5,28,"#973d49",3);r(4,28,5,2,"#d8ab57");break;
 case "Ancient Statuette":p([[12,4],[19,4],[23,9],[21,15],[25,22],[25,25],[28,26],[28,29],[4,29],[4,26],[8,25],[8,22],[11,15],[9,9]],ink);p([[13,6],[18,6],[21,9],[19,15],[23,22],[23,25],[9,25],[10,22],[13,15],[11,9]],"#668276");p([[13,7],[16,7],[16,13],[13,15],[11,22],[15,23],[17,15],[17,10]],"#a1ae8f");r(6,27,20,1,"#a1ae8f");break;
 case "Jeweled Crown":p([[3,7],[8,12],[12,5],[16,12],[21,4],[24,12],[29,7],[26,24],[6,24]],ink);p([[5,9],[9,14],[12,8],[16,15],[21,7],[24,14],[27,10],[24,22],[8,22]],"#d9a843");r(8,20,16,2,"#f5d07a");r(10,16,3,3,"#9d4357");r(15,17,3,3,"#4d8c83");r(21,15,3,3,"#9d4357");r(20,7,2,2,"#ffe7a2");break;
 case "Royal Scepter":l(7,27,22,10,ink,4);l(8,27,23,10,"#dca94c",2);l(10,24,21,11,"#f6d17b");oval(16,3,13,13,"#d2a245","#f2ce78","#927039");p([[20,5],[25,5],[27,9],[23,13],[18,9]],"#6aa7ac");r(21,6,3,2,"#c7ede2");r(6,27,4,3,"#b78943");break;
 case "The Gemstone Egg":p([[13,3],[19,3],[24,8],[28,17],[27,24],[22,28],[10,28],[5,24],[4,17],[8,8]],ink);p([[13,5],[19,5],[22,9],[26,17],[25,23],[21,26],[11,26],[7,23],[6,17],[10,9]],"#b99754");p([[13,6],[19,6],[23,13],[20,17],[12,17],[9,13]],"#3d817c");p([[8,17],[12,15],[20,15],[24,17],[24,22],[20,25],[12,25],[8,22]],"#793c56");l(10,11,13,7,"#a8ddc5");r(14,9,4,4,"#d3ead3");r(15,19,3,3,"#ec9ba0");l(7,17,25,17,"#f3cf79");l(10,24,22,24,"#e6bb66");break;
 case "The King's Favor":r(5,4,22,25,ink);r(7,6,18,21,"#e2cca5");r(9,8,14,14,"#7f7463");p([[10,21],[11,17],[15,15],[18,15],[22,17],[22,21]],"#87464c");e(13,11,7,7,"#d6a478");r(12,10,9,2,"#d9b45d");r(13,8,2,3,"#e5c76e");r(16,8,2,3,"#e5c76e");r(19,8,2,3,"#e5c76e");l(10,24,15,23,"#433c36");l(15,23,13,25,"#433c36");l(15,25,21,23,"#433c36");break;
 default:throw Error("Missing sprite "+name)
 }
}
// Each definition is [name, trade, town, skin palette, hair palette, coat, trim, headwear, facial hair, build, expression].
const merchants=[
["Edmund","Clothier","Oakbridge",0,0,"#56706b","#b7ab7b","cap","stubble",0,0],
["Beatrice","Antiquarian","Oakbridge",1,1,"#803c4a","#d3aa6b","braid","none",1,1],
["Lucian","General trader","Oakbridge",2,2,"#66587d","#bc9a69","hood","mustache",0,2],
["Marta","Household merchant","Oakbridge",3,3,"#6e774e","#e0c392","scarf","none",2,0],
["Oswin","Potter","Oakbridge",0,4,"#765640","#beb4a0","cap","full",2,1],
["Agnes","Dairy merchant","Ashford",0,1,"#87654b","#e4caa4","bonnet","none",2,1],
["Rowan","Farmer","Ashford",1,0,"#7a7448","#c5a66d","straw","stubble",1,0],
["Elsie","Weaver","Ashford",2,4,"#85504a","#cbb6a0","braid","none",0,1],
["Tobin","Grain dealer","Ashford",3,2,"#74613f","#c7b185","straw","mustache",2,2],
["Hester","Wool merchant","Ashford",1,3,"#466c77","#c6c3a3","scarf","none",1,2],
["Garrick","Blacksmith","Ironhaven",1,4,"#514e48","#9d744b","bare","full",2,2],
["Runa","Miner","Ironhaven",0,3,"#53626d","#b48e64","cap","none",1,2],
["Dorian","Metals broker","Ironhaven",2,0,"#56506b","#c6a66f","bare","goatee",0,0],
["Bram","Toolmaker","Ironhaven",3,1,"#644f3c","#bd9161","hood","mustache",2,1],
["Sigrid","Armorer","Ironhaven",1,4,"#3e555e","#b5b9a8","braid","none",2,0],
["Gregor","Maritime importer","Port Meridian",1,0,"#773f45","#d2ae69","cap","full",2,1],
["Nadia","Spice trader","Port Meridian",3,0,"#5a746b","#e2b777","scarf","none",1,1],
["Farid","Gem dealer","Port Meridian",2,2,"#505b83","#dfbf80","turban","goatee",0,0],
["Isolde","Silk merchant","Port Meridian",0,3,"#754a75","#d0b4a7","braid","none",0,2],
["Mateo","Ship supplier","Port Meridian",3,4,"#496c70","#bcad83","cap","mustache",1,0],
["Mira","Herbalist","Eldergrove",1,3,"#43654a","#a4bb7a","hood","none",0,1],
["Alder","Wood merchant","Eldergrove",0,4,"#5b6046","#c3a36c","bare","full",2,0],
["Celia","Winemaker","Eldergrove",2,1,"#986742","#e4c37f","bonnet","none",1,1],
["Fenwick","Forager","Eldergrove",3,2,"#505b3d","#b2a576","hood","stubble",1,2],
["Ysabel","Curio dealer","Eldergrove",0,0,"#59415c","#d4b875","scarf","none",0,0],
["Lady Eveline","Luxury broker","Crownsgate",0,3,"#853f52","#e5c27d","jewel","none",0,2],
["Cassian","Jeweler","Crownsgate",2,0,"#455478","#dec083","cap","goatee",0,0],
["Rosalind","Perfumer","Crownsgate",1,1,"#784d7c","#cbb8a4","jewel","none",1,1],
["Magnus","Art collector","Crownsgate",3,4,"#55465f","#cbb079","bare","full",2,0],
["Vesper","Royal purveyor","Crownsgate",2,2,"#394d50","#e2c178","turban","mustache",1,2] ,["Alaric","Ironmonger","Oakbridge",3,1,"#475a63","#bda779","bare","goatee",1,2],
["Faye","Weaver","Oakbridge",2,3,"#793d50","#deb781","bonnet","none",0,1],
["Piers","Vintner","Ashford",0,2,"#684c55","#baa36b","cap","mustache",1,0],
["Bess","Potter","Ashford",3,0,"#775c3d","#cdbb9a","scarf","none",2,1],
["Nils","Blacksmith","Ironhaven",2,1,"#60564d","#c39563","cap","full",1,0],
["Asha","Stone merchant","Ironhaven",3,3,"#4a6472","#b9a17b","scarf","none",0,2],
["Adrian","Winemaker","Port Meridian",1,1,"#715553","#d9ba75","cap","goatee",0,1],
["Safiya","Weaver","Port Meridian",3,4,"#5d477a","#d2b68c","turban","none",1,0],
["Juniper","Potter","Eldergrove",0,1,"#6c584d","#bca77f","bonnet","none",0,1],
["Oren","Fur merchant","Eldergrove",2,3,"#48604c","#b5ac80","hood","mustache",2,2],
["Marcellus","Jeweler","Crownsgate",1,2,"#514268","#e2c785","jewel","goatee",1,2],
["Liora","Weaver","Crownsgate",3,0,"#864a53","#cfb078","braid","none",0,1]];
const skin=[["#e1b18c","#f3c7a0","#b77c62"],["#c68d64","#e5b084","#946049"],["#a97251","#c68c64","#82523e"],["#81543f","#a26e50","#603c32"]];
const hair=[["#513b30","#7d5941"],["#7a4938","#b2764e"],["#292c2b","#4b4b42"],["#b99b68","#e1c48b"],["#a4a79c","#d1d1bc"]];
function shade(hex,f){let n=parseInt(hex.slice(1),16);return "#"+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,"0")).join("")}
function character(c,m){const {r,p,e,l}=painter(c);let [name,trade,town,sk,ha,coat,trim,hat,beard,build,exp]=m;let [s,light,sh]=skin[sk],[h,hh]=hair[ha];let left=build===2?3:build===1?5:8,right=48-left;let faceL=build===2?12:14,faceR=48-faceL;
 // torso & arms, neck and shoulders
 p([[left,60],[left,47],[left+3,40],[17,35],[31,35],[right-3,40],[right,47],[right,60]],ink);
 p([[left+1,59],[left+1,47],[left+4,41],[18,37],[30,37],[right-4,41],[right-1,47],[right-1,59]],coat);
 p([[left+2,47],[left+5,42],[15,40],[13,59],[left+2,59]],shade(coat,1.2));
 p([[right-2,48],[right-5,42],[33,40],[35,59],[right-2,59]],shade(coat,.7));
 l(left+5,49,left+5,59,shade(coat,.64));l(right-5,49,right-5,59,shade(coat,.64));
 r(20,31,8,8,sh);r(21,32,6,5,s);
 // garment variants
 if(trade.includes("smith")||trade==="Armorer"||trade==="Toolmaker"){p([[15,40],[33,40],[36,60],[12,60]],"#654b37");r(16,37,3,13,"#9e7351");r(29,37,3,13,"#9e7351");r(17,49,14,2,"#af8556");r(17,52,14,7,"#765640")}
 else if(hat==="hood"){p([[14,36],[24,43],[34,36],[38,44],[28,53],[20,53],[10,44]],shade(coat,.78));l(14,38,24,46,trim);l(33,38,24,46,trim);r(22,47,4,4,trim)}
 else if(town==="Crownsgate"||hat==="jewel"){p([[14,38],[24,46],[34,38],[31,53],[24,59],[17,53]],shade(coat,.75));l(14,38,24,46,trim,2);l(33,38,24,46,trim,2);r(23,46,2,13,trim);r(21,46,6,3,"#d3b276");r(23,47,2,2,"#ab5262")}
 else {p([[16,37],[24,44],[32,37],[30,47],[24,50],[18,47]],shade(coat,.68));l(16,38,24,45,trim);l(31,38,24,45,trim);r(23,46,2,14,shade(coat,.6));r(24,49,2,2,trim);r(24,55,2,2,trim)}
 // hair outline behind head and ears
 p([[faceL-2,10],[faceL+2,5],[29,4],[faceR+2,10],[faceR+2,28],[faceR-1,35],[faceL+1,35],[faceL-2,28]],ink);
 p([[faceL-1,10],[faceL+3,6],[29,6],[faceR+1,11],[faceR+1,28],[faceR-1,34],[faceL+1,34],[faceL-1,27]],h);
 if(hat==="braid"||hat==="jewel"){for(let i=0;i<6;i++){let x=faceR-1+(i%2),y=25+i*4;e(x,y,5,6,h);r(x+1,y+1,2,2,hh)}r(faceR,47,5,2,trim)}
 // ears & face polygon
 r(faceL-2,20,4,7,ink);r(faceR-1,20,4,7,ink);r(faceL-1,21,2,5,sh);r(faceR,21,2,5,s);
 p([[faceL+1,12],[faceL+5,9],[faceR-4,9],[faceR-1,13],[faceR-1,26],[faceR-4,31],[27,34],[21,34],[faceL+3,30],[faceL+1,26]],s);
 p([[faceL+2,14],[20,11],[24,12],[23,25],[19,29],[faceL+3,26]],light);
 p([[29,13],[faceR-2,14],[faceR-2,25],[faceR-5,30],[27,32],[25,30],[29,27]],sh);
 // hairline
 p([[faceL,14],[faceL+2,9],[20,6],[29,7],[faceR,11],[faceR,17],[faceR-3,17],[faceR-4,12],[24,12],[20,15],[faceL+3,15],[faceL+2,20],[faceL,20]],h);
 l(faceL+3,10,21,8,hh);r(25,8,5,1,hh);
 // eyebrows and eyes vary by temperament
 if(exp===2){l(17,17,21,18,h);l(27,18,31,17,h)}else{r(17,17,5,1,h);r(27,17,5,1,h)}
 r(17,20,5,2,"#e4d9bc");r(27,20,5,2,"#e4d9bc");r(19,20,2,2,ink);r(28,20,2,2,ink);
 r(23,20,2,6,light);r(25,23,2,3,sh);r(23,26,4,1,sh);
 if(beard==="full"){p([[faceL+1,25],[faceL+3,26],[21,28],[27,28],[faceR-2,25],[faceR-3,32],[27,38],[21,37],[faceL+3,32]],h);l(19,31,20,34,hh);l(26,31,26,36,hh);r(22,28,6,1,sh)}
 else if(beard==="mustache"){p([[19,26],[22,26],[24,27],[27,26],[30,27],[31,30],[27,29],[24,28],[20,29],[18,30]],h);r(22,31,5,1,sh)}
 else if(beard==="goatee"){r(20,27,8,2,h);p([[21,31],[27,31],[26,35],[23,36]],h);r(23,31,2,2,hh)}
 else{if(beard==="stubble"){for(let j=0;j<6;j++)r(17+(j*5)%15,27+j%5,1,1,h)}if(exp===1){r(20,29,2,1,sh);r(22,30,5,1,sh);r(27,29,2,1,sh)}else r(22,29,6,1,sh)}
 // hats and headwear
 if(hat==="cap"){p([[faceL-4,12],[faceL-1,6],[19,3],[30,3],[faceR+4,8],[faceR+4,13]],ink);p([[faceL-2,11],[faceL,7],[19,5],[29,5],[faceR+2,9],[faceR+2,11]],coat);r(faceL-2,12,faceR-faceL+6,3,shade(coat,.7));l(19,6,28,6,shade(coat,1.4))}
 if(hat==="straw"){p([[faceL-2,11],[faceL+1,5],[30,5],[faceR+2,11],[44,14],[42,16],[5,16],[3,14]],ink);p([[faceL,10],[faceL+2,6],[29,6],[faceR,10],[41,13],[39,14],[7,14],[5,13]],"#bfa06a");r(faceL,10,faceR-faceL,2,"#78563c");l(9,13,38,13,"#ebc98a")}
 if(hat==="scarf"||hat==="turban"||hat==="bonnet"){p([[faceL-4,10],[faceL,3],[28,2],[faceR+3,6],[faceR+4,15],[faceR,18],[faceR-2,12],[19,11],[faceL+2,17],[faceL-3,18]],ink);p([[faceL-2,10],[faceL+1,4],[28,4],[faceR+2,7],[faceR+2,14],[faceR,15],[faceR-3,10],[19,9],[faceL+1,15],[faceL-1,16]],hat==="bonnet"?trim:coat);l(faceL+2,6,faceR,8,shade(hat==="bonnet"?trim:coat,1.45),2);if(hat==="turban"){p([[23,6],[26,6],[28,9],[25,12],[22,9]],trim);r(24,8,2,2,"#b95c63")}if(hat==="scarf")p([[faceL-2,16],[faceL,27],[faceL+3,35],[12,39],[9,29],[10,18]],coat)}
 if(hat==="hood"){p([[faceL-4,15],[faceL-5,9],[19,1],[29,1],[faceR+4,9],[faceR+4,25],[faceR+1,34],[faceR-1,26],[faceR-1,14],[29,8],[19,8],[faceL+1,14],[faceL+1,27],[faceL-2,35]],shade(coat,.78));l(19,3,28,3,shade(coat,1.4));l(faceL+1,14,faceL+1,24,trim);l(faceR-1,14,faceR-1,24,trim)}
 if(hat==="jewel"){r(15,11,18,2,trim);p([[22,10],[24,7],[26,10],[24,14]],trim);r(23,10,2,2,"#b54f66");r(faceL-1,25,2,4,trim);r(faceR+1,25,2,4,trim)}
 // occasional accessories
 if(town==="Crownsgate"){r(32,49,3,3,trim);r(33,50,1,1,"#a04b50")}if(trade==="Maritime importer"||trade==="Gem dealer"){r(faceR+1,25,2,2,trim)}
}
const backgrounds={
"Oakbridge":["#83917a","#535946","#765b40"],"Ashford":["#a4a17b","#888450","#826a46"],"Ironhaven":["#737f83","#4d5a5b","#635b50"],"Port Meridian":["#829b9c","#456f78","#7b6651"],"Eldergrove":["#839178","#405c44","#65533b"],"Crownsgate":["#a59b7d","#686d62","#988765"]};
function backdrop(c,town){const {r,p,e,l}=painter(c);let [sky,land,wood]=backgrounds[town];r(0,0,160,80,sky);r(0,41,160,39,land);if(town==="Ironhaven"){p([[0,41],[24,6],[43,35],[66,3],[97,41]],"#5c696a");p([[16,19],[24,6],[31,17],[24,16]],"#b7c4bb");p([[56,17],[66,3],[75,20],[66,15]],"#c7cdc2")}
else if(town==="Port Meridian"){r(0,40,160,20,"#5b858b");for(let i=0;i<6;i++)r(8+i*28,44+i%3*4,15,1,"#9bb0a6");r(29,22,2,27,"#53483a");p([[31,22],[31,42],[48,42]],"#d7c6a1");p([[15,46],[51,46],[46,52],[21,52]],"#74503a")}
else if(town==="Eldergrove"){for(let i=0;i<8;i++){let x=i*23-10,y=10+i%3*5;r(x+8,y+12,5,38,"#4e4333");p([[x+10,y],[x-4,y+27],[x+23,y+27]],i%2?"#496449":"#385540")}}
else {for(let i=0;i<6;i++){let x=i*29-8,y=19+(i%3)*6;r(x,y+10,24,35,town==="Crownsgate"?"#b0a389":"#b9a484");p([[x-3,y+10],[x+12,y],[x+27,y+10]],i%2?"#735044":"#655b46");r(x+8,y+23,7,13,"#514b38");r(x+4,y+14,5,7,"#625d44");r(x+15,y+14,5,7,"#625d44");if(town==="Oakbridge"){r(x+1,y+10,2,34,wood);r(x+21,y+10,2,34,wood)}}}
r(0,0,160,7,"#42392b");r(0,7,160,3,wood);r(0,10,6,70,"#493a2c");r(154,10,6,70,"#493a2c");r(6,60,148,2,"#403c2e");
let stripe=town==="Crownsgate"?"#74424d":town==="Port Meridian"?"#426d70":"#666d48";for(let i=0;i<10;i++){let col=i%2?stripe:"#b6a47b";r(i*16,0,16,7,col);p([[i*16,7],[i*16+16,7],[i*16+14,11],[i*16+2,11]],shade(col,.85))}
r(8,57,35,6,wood);r(117,57,35,6,wood);for(let i=0;i<3;i++){let x=10+i*11;r(x,44,9,13,"#694d34");r(x+1,45,7,11,"#997048");r(x,47,9,1,"#473b30");r(x,54,9,1,"#473b30")}for(let i=0;i<3;i++){let x=120+i*10;r(x,47,8,10,"#a17b54");r(x,46,8,2,"#d0a66c");r(x,54,8,1,"#745636")}
}

function kingSprite(c){character(c,["The King","Sovereign","Crownsgate",0,4,"#733643","#e4c27a","bare","full",2,0]);const x=c.getContext("2d");x.imageSmoothingEnabled=false;for(const [a,b,w,h,col] of [[12,3,24,9,"#473320"],[13,5,22,6,"#cda343"],[13,1,4,6,"#ecc767"],[22,0,4,7,"#ecc767"],[31,1,4,6,"#ecc767"],[13,9,22,2,"#f5d78f"],[16,6,3,3,"#9e4253"],[23,6,3,3,"#568e82"],[30,6,3,3,"#9e4253"]]){x.fillStyle=col;x.fillRect(a,b,w,h)}}

function foolSprite(c){character(c,["Barnaby","Village Fool","Oakbridge",0,1,"#6c7851","#d3b26c","cap","none",1,1]);const x=c.getContext("2d");x.imageSmoothingEnabled=false;for(const [a,b,w,h,col] of [[17,19,6,4,"#f4e6cb"],[26,19,6,4,"#f4e6cb"],[21,20,2,3,ink],[26,20,2,3,ink],[18,17,5,1,"#6c4231"],[26,16,5,1,"#6c4231"],[20,29,8,2,"#633a30"],[21,29,6,1,"#e4d9bc"],[21,31,6,1,"#aa6656"],[8,47,5,5,"#a98b61"],[35,53,4,4,"#a98b61"]]){x.fillStyle=col;x.fillRect(a,b,w,h)}}
