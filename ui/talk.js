'use strict';
/* What the pets say when you open something, while you study or work, when you play with them,
   and to each other. {app} becomes the app's name. Shared by Windows and Mac. */
const TALK={
toffee:{
 study:['Studying? I’m impressed. Don’t tell anyone.','Smart human. I chose well.','I’ll guard the notes. By sitting on them.'],
 keepStudy:['{m} minutes of studying. Even I stayed awake.','{m} minutes! Your brain is purring.','Look at you go. I’m proud. Quietly.'],
 work:['Work time. You’ve got this.','{app}? Show it who’s boss.','Start small. One paw, then the next.'],
 keepWork:['{m} minutes in. Don’t stop now.','Steady, like a cat on a fence.','You’re doing it. Keep going.'],
 write:['Write one line. Then another.','May I walk on the keyboard? I’ll help.'],code:['Bugs? I catch those.','Let me push a key. Just one.'],design:['Add a cat. Trust me.'],
 ask:['Ask it who the best cat is.'],mail:['Anything from the fish shop?'],chat:['Say hi from me.'],meet:['I will walk past the camera.'],video:['Is it birds? Please be birds.'],music:['This one makes my tail move.'],
 game:['I bat things too. It’s a sport.'],mine:['Hey, that place looks like us!'],files:['So many boxes. Can I sit in one?'],photos:['Where are the ones of me?'],shop:['Buy the box. Any box.'],
 browse:['Ooh, where are we going?'],scroll:['Five minutes. I’m counting.'],other:['What’s this? Let me sniff it.'],
 hello:['Oh. You’re back. I didn’t miss you. Much.'],pet:['Prrrrr.','Lower. Left. Yes.'],poke:['Excuse me.','I will bite. Softly.'],chase:['The arrow! Mine!','Got it! …no.']},
rani:{
 study:['A wise bee studies before noon. Or after.','Knowledge is honey. Collect it.','The queen is proud of her scholar.'],
 keepStudy:['{m} minutes! The whole hive is clapping.','Such focus. You’d make a fine bee.','{m} minutes. I name you Royal Scholar.'],
 work:['To work! The hive believes in you.','One flower at a time. Begin.','{app} awaits its queen. That’s you.'],
 keepWork:['{m} minutes. Busy as a bee!','The honey is getting closer.','Splendid. Carry on, my dear.'],
 write:['Write it like a royal letter.'],code:['Make it buzz.','Tiny legs, big plans.'],design:['More gold, please.'],
 ask:['Ask it about bees.'],mail:['Royal post! Open it.'],chat:['Give them my regards. Bzz.'],meet:['Sit up straight. Crown on.'],video:['A royal film! I’ll take the front row.'],music:['Bzz bzz. I know this one.'],
 game:['Win it for the hive!'],mine:['Look for bees. Be kind to them.'],files:['A tidy hive is a happy hive.'],photos:['My best side is every side.'],shop:['Something golden, perhaps?'],
 browse:['Fly on. I’ll follow.'],scroll:['A short visit. Then back to the flowers.'],other:['Something new! The queen is curious.'],
 hello:['You return! The court may begin.'],pet:['Mind the crown.','Yes, yes. Adore me.'],poke:['One does not poke a queen.','Bzz! Rude.'],chase:['Halt, little arrow!','A race? I accept.']},
panda:{
 study:['Studying makes snacks taste better.','You read, I chew. Good team.','Big brain time. And snack time.'],
 keepStudy:['{m} minutes! That’s ten sugarcanes long.','So clever. Have a snack.','{m} minutes. You’ve earned a big hug.'],
 work:['Work now, snacks soon.','You can do it. I’ll sit here and believe.','Slow is fine. I’m slow. Look at me.'],
 keepWork:['{m} minutes. You’re stronger than bamboo.','Still going? Wow. I’d be asleep.','Nearly there. I can smell lunch.'],
 write:['Write about food.'],code:['Is there a snack function?'],design:['Make it round. Round is good.'],
 ask:['Ask it what’s for lunch.'],mail:['Is it a food delivery?'],chat:['Tell them I said yum.'],meet:['I’ll be quiet. *crunch*'],video:['Movie? I’ll get the sugarcane.'],music:['My tummy is dancing.'],
 game:['I’ll cheer. From down here.'],mine:['Can we farm sugarcane?'],files:['Which folder has the food?'],photos:['Any of lunch?'],shop:['Snacks go in the cart first.'],
 browse:['Let’s look for recipes.'],scroll:['Careful. Scrollu likes that place.'],other:['Can I eat it?'],
 hello:['You’re back! Did you bring food?'],pet:['Mmm. Tummy too, please.','So cosy.'],poke:['Boing.','That’s my snack tummy.'],chase:['Is that arrow… edible?','Wait for me!']},
foxi:{
 study:['Good. Knowledge is part of the plan.','Study now. Outsmart everyone later.','I saw you open that. Clever move.'],
 keepStudy:['{m} minutes. The plan is working.','{m} minutes. You’re getting dangerous.','Sharp as a fox. I would know.'],
 work:['Step one: begin. Step two: win.','I believe in you. That’s classified.','{app}. Excellent choice, partner.'],
 keepWork:['{m} minutes. They never saw you coming.','Right on schedule.','Keep going. I’ve cleared the path.'],
 write:['Leave out the secret parts.'],code:['I left no footprints. You left a bug.','Clever paws.'],design:['Hide a fox in it.'],
 ask:['Ask it what I’m thinking. It can’t.'],mail:['Secret messages. Finally.'],chat:['Tell them nothing.'],meet:['Nod slowly. Look mysterious.'],video:['I already know the ending.'],music:['Stealth music. Nice.'],
 game:['Go left. Trust me.'],mine:['Dig carefully. I hid something.'],files:['I may have buried something here.'],photos:['Evidence. Interesting.'],shop:['Wait for the sale.'],
 browse:['I’ll cover your tracks.'],scroll:['It’s a trap. Be quick.'],other:['Hm. I didn’t see that coming.'],
 hello:['You’re back. As I predicted.'],pet:['…Don’t stop.','Nobody saw this.'],poke:['I saw that coming.','Careful. I know things.'],chase:['It moved!','Now I pounce!']},
malai:{
 study:['Yay, studying! I’ll hold the pencil!','You’re so clever! Hop hop!','Every page grows a flower!'],
 keepStudy:['{m} minutes! Binky for you!','{m} whole minutes! I’m so proud!','Your brain is blooming!'],
 work:['You can do it! I’ll cheer!','Hop to it! One little hop first.','{app}! Let’s make something nice!'],
 keepWork:['{m} minutes! Go, go, go!','Look how far you’ve hopped!','Nearly picnic time. Keep going!'],
 write:['Ooh, a story? Is there a rabbit?'],code:['Hop over the bugs!'],design:['Pink! Use pink!'],
 ask:['Ask it for carrot facts!'],mail:['A letter! Is it an invitation?'],chat:['Invite them to the picnic!'],meet:['Wave! Wave with me!'],video:['Move over, I can’t see!'],music:['Ears up, let’s dance!'],
 game:['You’ll win! I know it!'],mine:['Plant carrots! So many carrots!'],files:['Tidy burrow, happy bunny.'],photos:['Aww! Look at that one!'],shop:['Do they have baskets?'],
 browse:['An adventure!'],scroll:['Just a tiny hop, then back!'],other:['Ooh! What does it do?'],
 hello:['You’re back! You’re back! You’re back!'],pet:['Hee hee! More!','My ears are happy.'],poke:['Eek! Tickles!','Boop you too!'],chase:['Wait, little arrow!','Tag! You’re it!']}};
/* mumbled in their sleep, when you are still up after bedtime */
const LATE={study:['Zzz… so clever… finish the page… then bed.','Zzz… proud of you… sleep helps you remember.'],work:['Zzz… it can wait till morning…','Zzz… you did enough today…'],scroll:['Zzz… not that one… go to bed…'],other:['Zzz… five more minutes… then sleep…','Zzz… turn the light off…','Zzz… still up?…']};
/* small talk between two pets: who speaks, and what */
const CHATS=[
 ['toffee','rani','Your crown is crooked.','It is not. …Is it?'],['rani','toffee','Bow, cat.','I’m lying down. That counts.'],
 ['panda','malai','Is that a picnic basket?','Carrots only!','I’ll take ten.'],['malai','panda','Race you to the edge!','You go. I’ll watch.'],
 ['foxi','toffee','I know where the treats are.','So do I. I ate them.'],['toffee','foxi','What’s the plan?','Nap first.','Good plan.'],
 ['foxi','panda','Guard this. Tell no one.','Is it food?','…No.','Then no.'],['panda','rani','Do bees share honey?','With kings and pandas, yes.'],
 ['malai','rani','Your wings are so shiny!','I know. Thank you.'],['foxi','malai','You hop very loudly.','THUMP. Sorry.'],
 ['rani','foxi','Are you awake?','I’m thinking. With my eyes shut.'],['malai','toffee','Do you want to hop?','I want to nap. Next to you.']];
/* games they ask for; the button starts them */
const INVITES={toffee:['Ball? Now? Please?','Throw it','ball'],rani:['Watch me do a lap!','Go, Rani!','fly'],panda:['My paws are empty.','Feed Ladoo','feed'],foxi:['Want to see a trick?','Show me','fox'],malai:['Shall I lay the blanket?','Picnic!','basket']};
