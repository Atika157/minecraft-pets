'use strict';
/* Who they are and what they say. One short English line at a time. */
const CAST={
toffee:{name:'Toffee',is:'the calico cat',sky:'linear-gradient(#d9ecff,#fbe6f3 60%,#fff3d6)',
 wear:['Teal collar','Daisy collar','Raincoat','Eid waistcoat','Explorer kit','Paw headphones'],
 power:['Big stretch','Heart cloud','Choozi the mouse','Purr wave','Garden Spirit'],
 say:{happy:['Work later. Love first.','I was not sleeping on your keyboard.','You may continue.'],love:['Fine. Keep scratching.'],thirsty:['My bowl is empty, and so is your glass.'],tired:['Come on, let’s watch birds from the window.'],stretch:['Do it like this. One long stretch.'],sad:['Oh. You picked the reels over me.','Put it down? I’m right here.'],worried:['Who is that? I don’t like it.'],angry:['Seven minutes! Put the phone down.','Close it, or I sit on your keyboard.'],bed:['Close the laptop. That’s my spot.'],water:['Good. Now scratch my head.'],eye:['The birds say hello.'],stretched:['Not bad, for a human.'],focus:['Work done? Now scratch my head.'],escape:['Now, all attention on me.']}},
rani:{name:'Rani',is:'the honeybee queen',sky:'linear-gradient(#cfe9ff,#eaf6ff 55%,#fff0f6)',
 wear:['Gold crown','Flower crown','Rain hat','Winter scarf','Royal cape','Honey headphones'],
 power:['Royal wave','Petal ring','Baby bee','Pollen puff','Royal garden'],
 say:{happy:['Bzz. The royal court is open.','I approve of today.','One lap, then work.'],love:['Permission granted. Adore me.'],thirsty:['Bzz. Let water be served.'],tired:['Look up. Look at the flowers.'],stretch:['One lap, then work.'],sad:['Not again. My poor garden.','Bzz. Come back to us?'],worried:['Keep away from my garden!'],angry:['Enough! That is a royal order.','The queen is not amused. Close it.'],bed:['The hive is closed. Good night.'],water:['The queen is pleased.'],eye:['Your eyes may return.'],stretched:['Almost graceful.'],focus:['Well done. The honey is yours.'],escape:['The garden is saved.']}},
panda:{name:'Ladoo',is:'the sweet-toothed panda',sky:'linear-gradient(#cfe9ff,#e2f6d8 60%,#fff6d9)',
 wear:['Just fluff','Straw hat','Snack bib','Ajrak shawl','Night cap and robe','Bamboo headphones'],
 power:['Roly-poly','Snack orbit','Chini the sugar cube','Belly bounce','Ganna King'],
 say:{happy:['Eat sugarcane, forget your worries.','What’s for breakfast?','Is it lunch yet?'],love:['This is sweeter than sugarcane.'],thirsty:['Water for you, sugarcane juice for me.'],tired:['Look far away. Maybe you’ll spot food.'],stretch:['Come on, let’s do a somersault.'],sad:['Even my sugarcane tastes sad now.','One reel turns into fifty. Close it?'],worried:['Don’t take my sugarcane!'],angry:['Now I’m getting angry. And hungry.','I will sit on your phone.'],bed:['Tummy’s full. Go to sleep now.'],water:['Slurp. Well done.'],eye:['Did you spot any food?'],stretched:['Well done. Now, food.'],focus:['Well done. Now, food.'],escape:['Let’s eat something to celebrate.']}},
foxi:{name:'Foxi',is:'the snow fox with a plan',sky:'linear-gradient(#ffd3a1,#ffe9d9 55%,#e6f1ff)',
 wear:['Winter fur','Berry wreath','Puffer jacket','Pashmina shawl','Detective coat','Snowflake headphones'],
 power:['Snow dive','Snowflakes','Gola the snowball','Frost wave','Aurora Fox'],
 say:{happy:['I’m not sleeping. I’m thinking.','I have a plan. Don’t ask.','I’ve been awake for ages.'],love:['Don’t tell anyone.'],thirsty:['Water? I already found your glass.'],tired:['Shh. Look far away. Something moved.'],stretch:['Lean back first, then leap!'],sad:['I had hoped you wouldn’t.','That app again? Let’s go.'],worried:['I knew it was coming.'],angry:['I saw everything. Close it.','My plan did not include this much scrolling.'],bed:['Pull up your tail and sleep.'],water:['Exactly as planned.'],eye:['It was just a leaf.'],stretched:['Now you can dive too.'],focus:['The plan worked.'],escape:['Told you. We won.']}},
malai:{name:'Malai',is:'the picnic rabbit',sky:'linear-gradient(#bfe3ff,#e6f3ff 55%,#ffe4ef)',
 wear:['Cotton fluff','Pink ear bow','Strawberry hat','Phulkari dupatta','Garden dungarees','Carrot headphones'],
 power:['Binky','Carrot ring','Gajar the carrot','Big thump','Moon Rabbit'],
 say:{happy:['It’s picnic weather today!','Is that a carrot?','Bring the basket!'],love:['Behind the ears, please.'],thirsty:['Drink water, grow a flower.'],tired:['Look at that cloud. Just like a rabbit!'],stretch:['Ears up, arms up!'],sad:['My ears are down. Please close it.','We were having such a nice day.'],worried:['Thump! Everyone, watch out!'],angry:['Thump! Thump! That’s enough!','I am a very cross rabbit.'],bed:['Ears down, eyes closed.'],water:['A sunflower just grew for you.'],eye:['A hibiscus just opened.'],stretched:['Yay! Two jumps!'],focus:['Yay! Two jumps!'],escape:['Bring the basket back!']}}};
const IDS=Object.keys(CAST),POWER_AT=[10,30,70,150,300],WEAR_AT=[20,50,110,220,260];
/* every prize in the order it is won, the same for everybody */
const PRIZES=[...POWER_AT.map((at,i)=>({at,i,kind:'power'})),...WEAR_AT.map((at,i)=>({at,i:i+1,kind:'wear'}))].sort((a,b)=>a.at-b.at);
/* three tiny hearts drift up from a spot inside a box; k is how big the pet is */
const HEART='<svg viewBox="0 0 7 6" shape-rendering="crispEdges"><path fill="#ff7fa8" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/><path fill="#ffc4d6" d="M1 1h1v1H1z"/></svg>';
function heartsAt(box,x,y,k=1){[[0,2,0],[12,1.5,.28],[2,1.5,.56]].forEach(([dx,px,wait],i)=>{const h=document.createElement('i'),w=Math.round(Math.max(1,px*k)*7);h.className='heart';h.innerHTML=HEART;
 h.style.cssText=`left:${Math.round(x+dx*k-w/2)}px;top:${Math.round(y)}px;width:${w}px;animation-delay:${wait}s;--dx:${(i%2?7:-4)*k}px;--up:${-34*k}px`;h.onanimationend=()=>h.remove();box.append(h)})}
