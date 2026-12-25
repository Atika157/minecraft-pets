'use strict';
/* What the pets say about whatever you are doing, when you play with them, and to each other.
   They text like it is the end of 2026: lowercase, short, deadpan, kind. Slang ages fast, so it is
   all in this file. Left out on purpose: words that rate looks or insult people, and the ones that
   are already embarrassing (skibidi, slay, bussin, it's giving).
   {app} is the app's name, {m} minutes or percent, {n} how many times. The same on Windows and Mac. */
const TALK={
toffee:{
 study:["studying?? who are you. i’m obsessed.","i’ll guard the notes. by sitting on them.","academic weapon. i’m just the weapon’s cat."],
 keepStudy:["{m} minutes of studying. even i stayed awake.","{m} min locked in. your brain is purring.","{m} minutes. i’m proud. don’t screenshot this."],
 work:["born to nap, forced to watch you work.","{app}? ok employee of the month.","one paw, then the next. you got this."],
 keepWork:["{m} minutes locked in. respectfully, wow.","{m} min of pure focus. aura +1000.","{m} minutes in and still eating. unreal."],
 write:["may i walk on the keyboard. it’s called collaborating."],code:["bugs? i eat those."],design:["add a cat. trust the process."],
 ask:["ask it who the best cat is. i’ll wait."],mail:["if it’s not the fish shop i don’t care."],chat:["say hi from me. or don’t. whatever."],meet:["i will be walking past the camera. it’s in my contract."],
 video:["please be birds. please be birds."],music:["my tail has never moved like this before."],game:["i knock things off tables. same skill set."],mine:["hey that’s literally where i’m from."],
 files:["so many folders. can i sit in one."],photos:["cute. where are the ones of me."],shop:["get the box. any box."],browse:["ooh where are we going."],search:["i also have questions. mostly about tuna."],
 newtab:["empty tab. empty head. same."],scroll:["i’m timing this. i don’t even own a clock."],other:["what’s this. let me sniff it."],
 hello:["oh you’re back. i didn’t miss you. much.","you were gone 5 business years."],pet:["prrrr. tell no one.","lower. left. yes. elite."],poke:["excuse me??","one more and i’m logging off."],chase:["the arrow. it’s mine. it’s always been mine.","got it! …no."]},
rani:{
 study:["knowledge is honey and you’re about to be rich.","the queen loves a scholar. main character behaviour.","smart AND gorgeous? save some for the hive."],
 keepStudy:["{m} minutes! the whole hive is on its feet.","{m} minutes. i hereby name you royal scholar.","{m} min. you ate and left no pollen."],
 work:["to work, bestie. the empire won’t build itself.","{app} awaits its queen. that’s you btw.","ceo of getting it done."],
 keepWork:["{m} minutes. busy as a bee and twice as iconic.","{m} min in. the honey is loading.","{m} minutes. a gold star. an actual gold one."],
 write:["write it like a royal decree. they’ll cope."],code:["make it buzz. that’s my only note."],design:["more gold. no, more."],
 ask:["ask it about bees. see if it’s worthy."],mail:["royal mail. open it dramatically."],chat:["give them my regards. bzz."],meet:["crown on. camera on. let’s go."],
 video:["a royal screening. front row, obviously."],music:["this song is so bee-coded."],game:["win it for the hive or don’t come home."],mine:["be nice to the bees in there. they’re family."],
 files:["a tidy hive is a rich hive."],photos:["every side is my good side. relatable?"],shop:["treat yourself. it’s just bee maths."],browse:["fly on. i’ll supervise."],search:["let the peasants of the internet answer."],
 newtab:["a fresh page. a new era."],scroll:["a short royal visit. SHORT."],other:["new app unlocked. the queen is intrigued."],
 hello:["you return! the lore continues.","finally. the court was getting mid."],pet:["mind the crown.","yes yes. adore me. it’s healthy."],poke:["one does not poke a queen.","bzz. rude. blocked."],chase:["halt, little arrow!","a race? you’re cooked."]},
panda:{
 study:["you study i snack. dream team.","big brain time. also snack time.","studymaxxing. i’m snackmaxxing."],
 keepStudy:["{m} minutes! that’s like ten sugarcanes.","{m} min. so smart. have a biscuit.","{m} minutes. come here. hug. now."],
 work:["work now, snacks soon. pinky promise.","i’ll sit here and believe in you. it’s cardio.","slow is fine. look at me. thriving."],
 keepWork:["{m} minutes?? i’d be asleep. twice.","{m} min in. stronger than bamboo fr.","{m} minutes. i can smell lunch from here."],
 write:["write about food. critics will love it."],code:["is there a snack function. asking for me."],design:["make it round. round is elite."],
 ask:["ask it what’s for lunch."],mail:["is it a delivery. is it food. is it food delivery."],chat:["tell them i said yum."],meet:["i’ll be so quiet. *crunch* sorry."],
 video:["movie? i’ll get the sugarcane."],music:["my tummy knows the choreography."],game:["i’m cheering. from down here. lying down."],mine:["can we farm sugarcane. it’s urgent."],
 files:["which folder has the food."],photos:["any of lunch? no? ok."],shop:["snacks go in the cart first. that’s the law."],browse:["let’s look up recipes. for research."],search:["search 'snacks near me'. go on."],
 newtab:["blank. like my plate. sad."],scroll:["careful. scrollu lives there rent free."],other:["is it edible though."],
 hello:["you’re back! did you bring food?","i saved you a snack. then i ate it."],pet:["mmm. tummy too pls.","so cosy i might cry."],poke:["boing.","that’s my snack storage??"],chase:["is that arrow… edible?","wait for me. i’m built for comfort."]},
foxi:{
 study:["good. knowledge is part of the plan.","study now, outsmart everyone later.","villain arc but it’s just good grades."],
 keepStudy:["{m} minutes. the plan is working.","{m} min. you’re getting dangerous.","{m} minutes locked in. they’re not ready."],
 work:["step one: begin. step two: win.","i believe in you. that’s classified.","{app}. a bold opening move."],
 keepWork:["{m} minutes. they never saw you coming.","{m} min in. right on schedule.","{m} minutes. quiet grind. loud results."],
 write:["leave out the secret parts."],code:["i left no footprints. you left a bug."],design:["hide a tiny fox in it. easter egg."],
 ask:["ask it what i’m thinking. it can’t."],mail:["secret messages. finally."],chat:["tell them nothing. screenshot everything."],meet:["nod slowly. mysterious aura unlocked."],
 video:["i already know the ending. i won’t say it. i want to."],music:["stealth playlist. tuff."],game:["go left. trust me. i’ve seen things."],mine:["dig carefully. i hid something."],
 files:["i may have buried something in here."],photos:["evidence. interesting."],shop:["wait for the sale. patience is a weapon."],browse:["i’ll keep watch. go."],search:["i knew the answer. i was waiting."],
 newtab:["a clean trail. nice."],scroll:["it’s a trap. in and out. thirty seconds."],other:["hm. plot twist."],
 hello:["you’re back. as i predicted.","and we’re back. the lore deepens."],pet:["…don’t stop.","nobody saw this. nobody."],poke:["saw that coming.","careful. i know things."],chase:["it moved. it MOVED.","now i pounce."]},
malai:{
 study:["omg studying!! i’ll hold the pencil!","you’re so clever it’s actually unfair!","every page grows a flower. i don’t make the rules!"],
 keepStudy:["{m} minutes!! binky for you!","{m} WHOLE minutes!! crying. so proud.","{m} min! your brain is blooming!"],
 work:["you got this!! i’m being so loud about it!","one tiny hop first. then the rest!","{app}!! let’s make something cute!"],
 keepWork:["{m} minutes!! go go GO!","{m} min!! look how far you hopped!","{m} minutes! picnic after? you earned it!"],
 write:["ooh a story? is there a rabbit in it?"],code:["hop over the bugs! hop!"],design:["pink. PINK. i’m begging."],
 ask:["ask it for carrot facts!!"],mail:["a letter!! is it an invitation?"],chat:["tell them they’re invited to the picnic!"],meet:["wave!! wave with me!"],
 video:["scoot over i can’t see!"],music:["ears up!! this is our song now!"],game:["you’re gonna win i can feel it!"],mine:["plant carrots!! so many carrots!"],
 files:["tidy burrow, tidy mind!"],photos:["aww STOP look at that one!"],shop:["do they have baskets?? asking for a friend!"],browse:["side quest!! i’m in!"],search:["ooh i love learning things!"],
 newtab:["a new tab!! anything could happen!"],scroll:["one tiny hop, then right back ok!"],other:["ooh what does it do!"],
 hello:["you’re back you’re back YOU’RE BACK!","i counted every second! i can only count to four!"],pet:["hee hee more!","my ears are so happy rn!"],poke:["eek! tickles!","boop you too!!"],chase:["wait little arrow!","tag! you’re it!"]}};

/* any of them can say these */
const ANY={
 study:["ok academic comeback. we see you.","lock in. i’ll be quiet. mostly.","canon event: you actually open the notes.","people who study with a pet are 73% cooler, according to a study i just made up.","future you just sent a thank you text.","brain gains loading…","romanticise it. tea. good light. notes.","ngl this is so iconic of you. academically."],
 work:["lock in era.","born to frolic, forced to {app}.","let them cook.","ok we’re so back.","gold star behaviour already.","how it feels to open {app} voluntarily: heroic.","please stop asking santa for an awesome worker. you’re taken.","main character at their desk. cinematic."],
 write:["one line. then another. that’s the whole trick.","ok author. drop the first sentence.","the draft can be bad. drafts are supposed to be a mess.","your keyboard is about to be so loud.","write now, delete dramatically later."],
 code:["it works on my machine. i don’t have a machine.","one semicolon and we’re all cooked.","hacker voice: i’m in.","delulu is thinking it’ll run first try. run it.","may your errors be on line one.","touch code now, touch grass after."],
 design:["ok visionary.","that spacing? chef’s kiss.","make the logo bigger. sorry. i had to.","the taste is tasting.","this is going on the fridge.","final_final_v3 energy."],
 ask:["asking the robot instead of me? ok. noted.","say please. just in case.","two brains. one is mine. you have three.","be nice to it. it’s never had a snack.","check its homework though. fr."],
 mail:["inbox. the final boss.","born to write 'xoxo', forced to write 'kind regards'.","reply all is a jump scare.","'per my last email' is crazy work. use it.","in and out. twenty minute adventure."],
 chat:["ooh who are we texting.","spill. actually don’t. ok do.","is it the group chat. what’s the lore.","reply now or you’ll 'forget' for three days.","double texting is brave and i support it.","typing… typing… the suspense."],
 meet:["check your mic. check it again.","you’re on mute. probably. just in case.","this could’ve been a text.","camera face: activated."],
 video:["one episode. sure. i’ve heard that one before.","ooh what are we watching.","snacks? before we press play? hello?","this is self care. i looked it up.","volume up, i’ve got tiny ears."],
 music:["aux cord privileges: granted.","ok this goes hard.","this song just added 500 aura.","main character walk music.","nobody talk. it’s the good part.","the playlist ate."],
 game:["one more game (it will not be one).","lock in. this is our championship.","if we lose it’s lag.","gg in advance.","tell them you’ve got a coach. it’s me."],
 mine:["we’re going home!!","no digging straight down. we talked about this.","build me a house. a small one. with a pool.","creeper behind you. jk. …unless?"],
 files:["looking for something? same. always.","new folder (7) is a cry for help.","rename that file. future you is begging.","the downloads folder has lore."],
 photos:["ok photo dump incoming.","this one. post this one.","the camera roll is a museum.","core memory located."],
 shop:["add to cart is free. that’s just facts.","if it’s on sale you’re basically earning money.","do we need it? no. next question.","just looking (famous last words).","some bills are non-negotiable. this isn’t one. probably."],
 browse:["side quest unlocked.","ooh what’s this.","tab number 47. no judgement.","down the rabbit hole we go.","i’m just here for the plot.","new page who dis."],
 search:["ooh what are we looking up.","good question honestly.","the search bar knows too much.","don’t click page two. nobody comes back.","detective era."],
 news:["reading the news voluntarily? grown.","one article. then something with puppies.","staying informed. respect.","if it gets heavy come pet me."],
 sport:["who are we supporting. quick. i need to be loud.","i don’t know the rules but i’m stressed.","the aura in this stadium."],
 maps:["are we going somewhere? can i come?","touching grass, but planned.","window seat. called it.","adventure era loading."],
 food:["ooh. order. extra. for me.","this is the most important tab you’ll open today.","cooking is brave. ordering is wise.","get the fries. always the fries."],
 newtab:["a new tab. the possibilities.","you forgot what you were gonna search, didn’t you.","fresh start.","go on. i’m watching."],
 task:["ooh who are we ending.","someone’s using too much memory. it’s not me. (it might be me.)","end task is so cold. i respect it."],
 settings:["changing settings like it’s a new era.","please don’t touch the pet settings. please.","did we break it or are we fixing it.","dark mode. obviously."],
 shot:["screenshot? for the evidence. smart.","did you get my good side.","saving receipts. noted."],
 scroll:["just five minutes. (narrator: it was not.)","ok but we close it after this one.","the algorithm has been waiting for you.","one reel. ONE."],
 other:["ooh a new one. what does it do.","never seen this before. plot twist.","ok mysterious.","adding this to the lore.","i have no idea what this is and i support it."]};

/* one app at a time */
const NAMED={
 "WhatsApp":["47 unread. they miss you. or it’s one group.","voice note over 2 minutes? that’s a podcast."],"Gmail":["9,000 unread is a personality trait.","gmail. deep breath. ok go."],"Discord":["discord open. productivity left the chat.","someone’s in the vc. go go."],
 "Slack":["*knock knock knock* that sound lives in my dreams."],"Teams":["teams. my condolences."],"Zoom":["pyjamas below the desk. elite."],"Google Meet":["is your camera off. double check."],
 "YouTube":["here for a tutorial, leaving with a 2 hour documentary.","skip ad. skip ad. SKIP AD."],"Netflix":["45 minutes choosing, 10 minutes watching. classic.","'are you still watching' is so judgy."],"Spotify":["your wrapped is taking notes.","ok dj."],"Twitch":["chat, is this real?"],
 "Word":["word moved one picture and the whole page left.","ctrl s. ctrl s. ctrl s."],"Excel":["excel?? someone’s getting promoted.","=SUM(you, being iconic)"],"PowerPoint":["no star wipe. be strong.","slide one: a photo of me."],"Google Docs":["the little cursor is waiting. no pressure.","'last edit was seconds ago'. comforting."],"Google Sheets":["the cells are celling."],
 "Notion":["making the to-do list prettier is NOT doing it. it’s cute though."],"your calendar":["future plans? in this economy?"],"LinkedIn":["'thrilled to announce' in 3, 2, 1…","i’m humbled and honoured to be a taskbar pet."],
 "VS Code":["vs code. dark mode. hoodie up.","47 extensions and still one bug."],"GitHub":["commit message: 'fixed stuff'. poetry.","push it. push it real good."],"Stack Overflow":["the elders will know."],"LeetCode":["leetcode for fun? be honest."],"the terminal":["black screen, scary text. so cool of you."],
 "ChatGPT":["it said 'great question!' to everyone btw."],"Claude":["oh i know that one. it wrote my jokes."],"Canva":["canva? ok creative director."],"Figma":["auto layout era."],"Photoshop":["layer 47 copy copy. we’ve all been there."],"Paint":["paint. a classic. an artist’s choice."],"CapCut":["the edit is about to go crazy."],
 "Pinterest":["pinning a life we WILL be living.","moodboard first, reality later."],"Duolingo":["the owl. don’t make eye contact."],"Wikipedia":["here for one fact, leaving with forty."],"Quizlet":["flashcards. academic weapon confirmed."],"Google Classroom":["due tonight at 11:59. it’s fine. we’re fine."],
 "Amazon":["it’ll arrive and you’ll go 'when did i order this'."],"Daraz":["free shipping if you add one more. they always win."],"Shein":["haul incoming."],"Calculator":["maths? voluntarily? are you ok."],"Minecraft":["bring me back a flower."],"Steam":["200 games. plays the same one."],"foodpanda":["a panda brings FOOD? goals."],"Settings":["turning it off and on again. a professional."]};

/* another video, song or page in the same place */
const NEXT={
 video:["another one? i’m seated.","ok the last one ate. this one better too.","'one more' count: lost it.","autoplay got you. it gets everyone.","new video. same blanket."],
 music:["ooh new song. approved.","skip rate: humble.","ok THIS one.","the queue is queueing."],
 study:["new page! look at you go.","next chapter. literally.","still learning. still iconic.","turning pages like it’s nothing."],
 write:["new doc? the author is on a roll.","chapter two."],code:["different file. same energy.","found the bug yet? no rush. (rush.)"],design:["another one? the portfolio is portfolio-ing."],
 shop:["ooh that one’s cute too.","comparing prices. grown behaviour.","put it in the cart. just to look at it there.","the cart is getting heavy bestie."],
 search:["still looking? we’ll find it.","new question just dropped.","reworded it. smart."],
 news:["another article. so informed."],files:["different folder. the hunt continues."],photos:["ooh next one. swipe swipe.","saving that one."],maps:["ooh or there. let’s go there."],food:["ooh. that one. get that one."],work:["next task? unstoppable."],
 other:["ooh new page.","and we’re somewhere else now.","click click click. love the pace.","plot development.","where are we now.","i’m following. barely."]};
/* still there after a while */
const STAY={
 study:["still here. still smart.","you, the notes, me. perfect trio."],work:["still locked in. i’m taking notes.","quiet focus. loud aura.","shoulders down. jaw loose. ok continue."],
 write:["the words are wording.","is it good? it’s good. keep going."],code:["you’ve stared at that line for a while. blink.","explain it to me. i’m the duck now."],design:["ok but it was already pretty two versions ago."],
 video:["{m} minutes in. what did i miss.","who’s that. why’s he sad. what’s happening.","blink. your eyes will thank you."],music:["{m} minutes of vibes. no skips.","this playlist is carrying your whole day."],
 game:["{m} minutes. 'one more game' huh.","are we winning? just nod.","sit up. gamer posture is a myth we can end."],mine:["{m} minutes and we still live in a dirt house.","is it night in there too?"],
 chat:["{m} minutes of chatting. so what’s the tea.","still texting? this is a novel now.","what are they saying. what are you saying."],ask:["you and the robot are getting close."],mail:["still in the inbox? come back to us."],
 shop:["{m} minutes and nothing in the cart? growth.","close it, sleep on it, buy it tomorrow. science."],browse:["{m} minutes here. must be good.","still reading? i’m invested too."],scroll:["you said one. i remember everything."],
 other:["{m} minutes here. cosy.","still going? ok legend.","just checking in. you look great.","sip of water? no reason. just love you.","how we doing. thumbs up? thumbs up."]};
/* back again */
const AGAIN={mail:["checking it again? it’s been a minute. literally.","{n} times. they haven’t replied. breathe."],chat:["back in the chat. {n} times now. who IS it.","they text back yet?"],scroll:["{n} times. we need to talk."],
 other:["{app} again? visit number {n}. it’s getting serious.","back so soon. {n} times now.","{n} times in ten minutes. do you live here?","we were JUST here."]};
/* While you scroll they do not stop: one roast after another, a different pet each time. About the
   scrolling, never about looks or worth. {m} is how many minutes it has been. */
const ROAST={
 any:["oh we’re scrolling. shocking. nobody saw this coming.","the thumb is getting more exercise than you.","your to-do list just sighed. out loud.","ah yes. the important business.","you said five minutes. in which timezone.","name one thing you just watched. ONE.","you’re not even laughing. you’re just breathing through your nose.","close it. i dare you. see. you can’t.","the algorithm knows you better than your family.","this is your villain origin story and it’s boring.","somewhere a book with your name on it is crying.","you’ve been influenced. i can smell it.","npc behaviour. respectfully.","touch grass. touch a wall. touch anything else.","your screen time report is going to need a parental guide.","born to thrive, forced to watch strangers make pasta.","people who scroll this much are cooked, according to a study i just made up.","the attention span is in the room with us? where?","you scrolled past the same thing twice. you didn’t notice.","that wasn’t even a good one and you watched it twice.","aura: -500. and counting.","breaking news: nothing happened. keep scrolling i guess.","is the life-changing content in the room with us.","i’ve seen loading screens with more ambition.","your future self just unfollowed you.","one more, you said. forty more ago.","you’re not relaxing. you’re buffering.","the wifi is embarrassed to be involved.","even the ads are worried about you.","go on. tell me it’s 'research'.","your water is warm. your tea is cold. your thumb is fine.","main character? bestie you’re in the comments section.","i’m a pixel animal and i have more going on today.","you opened this by muscle memory. be honest.","not you saving a workout you’ll never do.","adding this to the list of things we’re leaving behind in 2026.","we could’ve been iconic today. we chose this.","your brain just asked for a refund."],
 toffee:["i lick my own foot for fun and i’m judging YOU.","i sleep 18 hours and still get more done.","wow. staring at a small light. and they call ME simple.","i’ve knocked over cups with more purpose.","i’d say 'get up' but i’d have to care."],
 rani:["my workers make honey. my human makes excuses.","the crown is slipping. so are your standards.","i visited 2,000 flowers today. you visited one app.","a queen does not scroll. a queen is scrolled ABOUT.","off with this app’s head."],
 panda:["i eat for 14 hours a day and even i think this is a lot.","at least my snacks have fibre.","i’m literally the lazy one. that’s MY job. give it back.","you’ve watched nine cooking videos. you’ve cooked zero.","junk food for the eyes. and you’re not even sharing."],
 foxi:["the trap is working. you’re the one in it.","i’ve studied you. you’ll say 'last one' in 3… 2…","they set out bait and you said 'ooh'.","your phone is playing you. brilliantly.","i’d rob you right now. you wouldn’t notice."],
 malai:["i love you SO much but this is embarrassing!!","i hopped forty times!! you moved one thumb!!","the picnic is getting COLD!! picnics don’t even get cold!!","i made you a flower and you didn’t look up!!","this is me being supportive!! close it!!"],
 instagram:["the reels are reeling you in. it’s in the name.","watching everyone’s highlight reel from your blooper reel.","you’re on their story from 2 seconds ago. so casual.","explore page? explore outside.","don’t you dare double tap a photo from 2019.","someone’s holiday, someone’s brunch, and you. at a desk.","photo dump? this whole session is a dump.","you’ve typed zero comments and judged forty people.","instagram opened itself again huh. crazy how that happens."],
 tiktok:["your for you page is a cry for help.","part 7? you watched parts 1 to 6??","that sound is going to live in your head till march."],
 facebook:["facebook?? are you selling a sofa.","your aunt just saw you’re online. run.","reading the comments section. for sport."],
 x:["arguing with an egg with four followers. healthy.","you came for news and stayed for the fight.","every post there is someone’s worst idea."],
 reddit:["a stranger’s roommate drama. truly vital.","am i the problem? yes. close reddit.","you’ve read 200 comments and the original post zero times."],
 snapchat:["protecting that streak like it pays rent.","a photo of a ceiling. riveting."],
 "youtube shorts":["shorts. short videos, long regret.","a movie cut into 90 pieces and you’re watching all of them."],
 threads:["threads. for when one feed wasn’t enough."],
 long:["{m} minutes. you could’ve learned to knit.","{m} minutes. that’s a whole nap you wasted.","{m} minutes and nothing to show for it. iconic, in a sad way.","it’s been {m} minutes. i counted. i had to. for the court case.","{m} minutes. the thumb needs a union.","{m} minutes. a whole episode of a show where nothing happens.","{m} minutes of your one precious life. on THIS."],
 late:["it’s this late and THIS is what we’re doing.","revenge bedtime? the only victim is you. tomorrow.","your alarm is laughing right now.","the moon is judging. i asked."],
 focus:["this is focus time?? focused on WHAT.","you set a timer and then betrayed it. in public.","'deep work' and it’s a reel."]};
/* picked up and thrown */
const THROWN={air:["AAAAAAA","EXCUSE ME??","PUT ME— AAAA","WHYYYYY","i did NOT sign up for this—"],
 toffee:["did you just THROW me. ME.","i land on my feet. you’ll land on my list.","i’m knocking your cup over. today.","wow. ok. claws are out."],
 rani:["you threw a QUEEN. guards!!","my crown touched the FLOOR.","this is treason. actual treason.","i have a stinger, you know."],
 panda:["i was SNACKING.","i’m not a ball. i’m just round.","my tummy landed first. rude.","you owe me ten sugarcanes. minimum."],
 foxi:["i’m adding this to the file. the BIG file.","you’ll regret that. not today. but soon.","that was NOT in the plan.","revenge arc: started."],
 malai:["HEY!! i’m a rabbit not a frisbee!!","THUMP!! that was SO mean!!","no picnic for you!! NONE!!","i’m telling EVERYONE!!"],
 again:["{n} times. {n}. i’m calling a lawyer.","throw number {n}. we’re not friends right now.","ok i’m officially crashing out.","{n} throws?? who raised you.","do it again and i’m unionising the others."]};
/* a lot at once */
const HOP=["{n} things in one minute. are you ok. blink twice.","pick a window. any window. i’m dizzy.","tab, tab, tab, tab. it’s a rhythm game.","multitasking or panicking? both is fine.","ok breathe. what are we looking for."];
const POWER={plug:["ooh we’re charging. literally and emotionally.","plugged in at {m}%. recharge era.","electricity. yum."],unplug:["unplugged. we’re free. {m}% of freedom.","going wireless. so mysterious.","{m}% and a dream."],low:["{m}%. we’re cooked. find the charger.","{m}% battery. this is not a drill. well it’s kind of a drill.","i can see the light. charger. please. {m}%."],full:["100%. at least one of us is.","fully charged. unplug and go live."]};
/* mumbled in their sleep, when you are still up after bedtime */
const LATE={study:["zzz… academic weapon… needs sleep…","zzz… you know it already… go to bed…"],work:["zzz… it’s not that deep… do it tomorrow…","zzz… nobody is emailing back at this hour…"],scroll:["zzz… revenge bedtime… i see you…","zzz… put the reel down…"],other:["zzz… we’re so cooked tomorrow…","zzz… sleepmaxxing… join me…","zzz… still up?… be serious…","zzz… bedtime was ages ago bestie…"]};
/* small talk between two pets: who speaks, and what */
const CHATS=[
 ['toffee','rani',"your crown is crooked.","it’s called styling. …is it really?"],['rani','toffee',"bow, cat.","i’m lying down. that’s a deep bow."],
 ['panda','malai',"is that a picnic basket?","carrots only!","i’ll take ten."],['malai','panda',"race you to the edge!","you go. i’ll clap."],
 ['foxi','toffee',"i know where the treats are.","so do i. i ate them."],['toffee','foxi',"what’s the plan?","nap first.","elite plan."],
 ['foxi','panda',"guard this. tell no one.","is it food?","…no.","then no."],['panda','rani',"do bees share honey?","with kings and pandas, yes."],
 ['malai','rani',"your wings are so shiny!!","i know. thank you. go on."],['foxi','malai',"you hop so loudly.","THUMP. sorry!!"],
 ['rani','foxi',"are you asleep?","i’m thinking. with my eyes shut."],['malai','toffee',"do you want to hop?","i want to nap. next to you."],
 ['toffee','malai',"who’s the favourite. be honest.","all of us!!","so me."],['panda','toffee',"on a scale of 1 to snack?","snack.","correct."],
 ['rani','malai',"rate my entrance.","ten out of ten!! you flew!!"],['foxi','rani',"i have lore about you.","delete it."],
 ['malai','foxi',"what’s your roman empire?","the chicken i almost caught.","aww!!"],['toffee','panda',"are they working or pretending?","shh. let them cook."]];
/* games they ask for; the button starts them */
const INVITES={toffee:["ball? now? please? i’ll be normal about it.",'Throw it','ball'],rani:["watch me do a lap. it’s going to eat.",'Go, Rani!','fly'],panda:["my paws are empty. tragic.",'Feed Ladoo','feed'],foxi:["wanna see a trick? no pressure.",'Show me','fox'],malai:["picnic?? picnic!! i brought the blanket!",'Picnic!','basket']};
