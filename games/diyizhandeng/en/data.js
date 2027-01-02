// 由 tools/build_en.js 生成，别直接改

(function(g){'use strict';
const D=g.DG={};

D.SEGS={
 shop:{name:'Online sellers',who:'People who sell on Amazon, Etsy and Shopify. Sharp with numbers, never a free hour.',acc:.9,subs:[['Mom-and-pop shops',26000,.7,0],['Growing teams',6000,1.5,.05],['Brand agencies',1300,2.8,0]],ch:{community:1.1,content:.9,outreach:.9,ads:1,social:.9,launch:.4},cpc:2.7,
  people:[['Maria','f'],['Dave','m'],['Amy','f'],['Marcus','m'],['Greg','m'],['Denise','f']],lines:['The garage is the warehouse. Still printing labels at 11 p.m.','Three stores, eight people, hundreds of Slack messages a day.','Running a dozen brands’ stores at once.']},
 creator:{name:'Content creators',who:'They post for a living. Easy to reach, love trying new tools, and love switching.',acc:1.2,subs:[['Side-gig creators',40000,.55,-.05],['Full-time creators',7000,1.3,.05],['Small studios',1200,2.8,0]],ch:{community:1.2,content:1,outreach:.8,ads:.9,social:1.5,launch:.8},cpc:1.6,
  people:[['Chloe','f'],['Diego','m'],['Priya','f'],['Tyler','m'],['Vanessa','f'],['Kevin','m']],lines:['Day job, then editing until midnight.','Two years full time. Solid following, income all over the place.','Signed nine creators. Hasn’t been on camera in a while.']},
 food:{name:'Restaurant owners',who:'They don’t read email and they don’t read blogs. When something’s on fire, they pay fast.',acc:.5,subs:[['Single locations',30000,.8,0],['Three-to-five-unit chains',4000,2,.06],['Coffee shops',12000,1,0]],ch:{community:.5,content:.45,outreach:.7,ads:.8,social:.8,launch:.08},cpc:4.3,
  people:[['Frank','m'],['Linda','f'],['Raj','m'],['Rosa','f'],['Emma','f'],['Jamal','m']],lines:['Eleven years in. Runs the kitchen and the floor.','Four locations. On the third round of managers.','A tiny shop, two people splitting shifts.']},
 coach:{name:'Coaches & teachers',who:'The person is the business. Lose students, lose everything.',acc:.9,subs:[['Solo coaches',22000,.9,0],['Studio owners',4500,1.8,.05],['Online teachers',8000,1.2,0]],ch:{community:1,content:.9,outreach:1,ads:.9,social:1.1,launch:.3},cpc:3.2,
  people:[['Chris','m'],['Nicole','f'],['Hector','m'],['Mei','f'],['Rachel','f'],['Tom','m']],lines:['Left the gym to go solo. About forty clients.','Six trainers on staff, and the rent is never late.','Recorded plus live. Three cohorts a year.']},
 dev:{name:'Indie developers',who:'Easiest to book, full of suggestions, and very fond of “I could build that myself.”',acc:1.5,subs:[['Weekend hackers',50000,.35,-.1],['Full-time indies',5000,1.3,.03],['Small dev shops',3500,1.9,0]],ch:{community:1.4,content:1.2,outreach:.7,ads:.6,social:1.1,launch:1.8},cpc:4.9,
  people:[['Ethan','m'],['Yuki','f'],['Andre','m'],['Anjali','f'],['Bill','m'],['Carlos','m']],lines:['Writes code at work all day, goes home and writes more code.','Third year of living off their own product.','Five people, client work, four projects going at once.']},
 pro:{name:'Small firms',who:'Accounting, law, design. Careful and slow, but once they’re in, they rarely leave.',acc:.45,subs:[['Solo practices',14000,1,0],['Ten-person firms',4200,2.2,.05],['Established firms',900,4,-.02]],ch:{community:.5,content:1.3,outreach:1.2,ads:1,social:.3,launch:.15},cpc:7,
  people:[['Susan','f'],['Brian','m'],['Angela','f'],['Victor','m'],['Walter','m'],['Helen','f']],lines:['Went out on my own last year. I’m the front desk and the partner.','Eleven of us. No weekends in busy season.','Twenty-some years in business. The clients have been around just as long.']},
 exam:{name:'Exam takers',who:'Lots of them, loud, everywhere. They pass and they’re gone.',acc:1.4,subs:[['Full-time studiers',60000,1,.05],['Studying while working',45000,1.5,.03],['Retakers',15000,1.2,.08]],ch:{community:1.3,content:1.1,outreach:.25,ads:.8,social:1.4,launch:.4},cpc:1.1,
  people:[['Lily','f'],['Noah','m'],['Jasmine','f'],['Omar','m'],['Hannah','f'],['Luis','m']],lines:['Studying for the MCAT. At the library when the doors open.','Works days, studies for the CPA until 1 a.m.','The bar exam, second try. Does not want a third.'],churn:.07}
};

const P=(id,seg,name,prod,f,step,hi,lo,now,c,w,k,pl)=>({id,seg,name,prod,f,step,hi,lo,now,c,w,k,pl});
D.PROBS=[
P('refund','shop','Returns and chargebacks','Handles returns, chargeback evidence and bad reviews for store owners',
 ['Auto-built evidence packets','All platforms in one inbox','Deadline reminders','Bad-review alerts','AI that out-argues buyers'],
 ['Digging up the evidence. Chats, tracking, photos. Half an hour an order.','I’m hopping between dashboards. I never know which one has a new dispute.','The deadlines. Miss one and you lose automatically. Money’s gone.','By the time I see a bad review it’s been up two or three days and my ranking’s already down.','The back-and-forth with buyers, I guess. It wears you out.'],
 ['Last night. A $160 order. I missed the chargeback deadline, so I lost the money and the item. Fourth one this month.','Last Saturday. Eleven refunds in one day. I started at two in the afternoon and went until night. Never ate.'],
 ['Last time… a month or two ago? The platform mostly handles it.','It happens. Two or three a month. I just refund them and move on.'],
 ['I pay a part-timer just for this. Nine hundred and something a month.','I do it myself. A couple clicks when I have a minute.'],['ClaimNest','ReturnPal'],79,4.9,.35),
P('listing','shop','Product photos and listings','Turns out usable product photos and listing pages, fast',
 ['Batch background swaps','Export for every marketplace size','Policy-violation check','Best-seller layouts','AI models'],
 ['Cutting out backgrounds. Twenty photos per product. My eyes are shot.','Every marketplace wants a different size. I redo the same image five times.','One banned word in the copy and they pulled my listing.','I want it to look like the ones that sell. I can’t get it there.','Booking a model. Just finding a time is a pain.'],
 ['I launched twelve products this week and spent three days on photos. By then the other guys had sold out.','Last week. My designer was out, so nothing new went up for seven days.'],
 ['We add products maybe once a quarter. Last time was the season change.','The factory sends photos. I use those. Never really thought about it.'],
 ['I send it to a designer. Forty bucks a product. Over a grand last month.','I take a picture with my phone and upload it.'],['SnapShelf','ListMint','PixCart'],49,8.6,.75),
P('stock','shop','Inventory and stockouts','Tells store owners when to reorder and how much',
 ['Low-stock warnings','Multi-warehouse sync','Reorder amounts','Dead-stock alerts','AI that predicts the next hit'],
 ['By the time I notice we’re out, my search ranking has tanked, and I can’t get it back.','The warehouse says one number, the dashboard says another. They never match.','How much to order is a guess every time. Too much ties up cash, too little and I’m out.','Stuff sitting at the back of the warehouse. I forget it exists until we count.','I just don’t know what’s going to be hot next month.'],
 ['Last month. My best seller was out for nine days. That’s ten grand, easy, and the ranking still isn’t back.','Few days ago. I oversold forty orders and apologized to every one of them by email.'],
 ['I dropship. I don’t hold stock.','I’ve got maybe twenty products. I can eyeball it.'],
 ['I bought an inventory system. Two grand and change a year, and I still import spreadsheets by hand.','There’s a spreadsheet. I update it when I remember.'],['StockWren','Restokk'],99,2.7,.2),
P('clip','creator','Long videos into shorts','Turns long footage into clips you can post',
 ['Finds the highlights for you','Captions that break in the right place','Batch export for every format','Keeps your editing style','One-click AI viral clips'],
 ['Finding the thirty good seconds in two hours of footage.','The captions break in all the wrong places. I fix them one by one.','Horizontal, vertical, square. Export, export, export.','Every tool’s edits look the same. My followers can tell it wasn’t me.','I want to press a button and go viral, you know?'],
 ['Last night. Three-hour stream. I edited until four in the morning and had to shoot today.','Nine clips this week. My wrist hurts. I turned down a sponsor because of the editing.'],
 ['I mostly shoot short. Not much to cut.','Last time I cut something long… start of the year?'],
 ['I hired an editor. Seventy bucks a clip, seventeen hundred a month.','I trim it on my phone.'],['ClipOtter','Snippit','CutJoy'],49,11.9,.9),
P('deal','creator','Sponsor quotes and late payments','Keeps track of sponsor quotes, deadlines and who still owes you',
 ['Rate benchmarks','Contract red flags','Payment reminders, with scripts','Deadline board','AI that negotiates for you'],
 ['Quoting. Too high and they walk, too low and I’m mad at myself.','There was an exclusivity clause I didn’t see. No competing brands for six months.','Getting paid. And I hate having to ask.','Deadlines colliding. Two deliverables on the same day.','The endless back-and-forth with brands.'],
 ['Right now. $6,500, four months late, and the person I dealt with has quit.','Just got burned last week. Seven rounds of revisions, then they said the budget got cut.'],
 ['I do two or three a year. We talk it through and that’s it.','They all come through friends. Never had an issue.'],
 ['I got a manager. She takes twenty percent.','It’s in my notes app.'],['DealJar'],69,2.2,.1),
P('topic','creator','Running out of ideas','Keeps creators supplied with ideas worth shooting',
 ['Breakdowns of hits in your niche','Idea library','Ideas mined from your comments','Post-mortems with data','AI script writer'],
 ['I scroll other people’s hits for two hours and still can’t tell you why they worked.','My ideas are written down in ten places. When I need one, I can’t find it.','Thousands of comments. There are ideas in there. I don’t have time to look.','I post it and that’s that. No idea what to change next time.','Writing the script. If somebody else did that, great.'],
 ['I missed this week. Sat there for two days and didn’t write one word.','Yesterday. Camera was set up, and I threw out the idea at the last second.'],
 ['I’m okay. I’ve got more ideas than time.','Now and then. I take a walk and something comes.'],
 ['I bought two courses on it. Over a thousand all in.','I scroll for a bit and something turns up.'],['SparkPile','HookLab','IdeaCrate'],29,5.4,.8),
P('roster','food','Scheduling and no-shows','Handles schedules, swaps and last-minute call-outs in one place',
 ['Self-serve shift swaps','Find a fill-in fast','Hours straight to payroll','Staffing by expected traffic','AI manager'],
 ['One swap means asking the whole group chat, and then I cover it anyway.','Somebody doesn’t show. I make twenty calls and get nobody.','Adding up hours at the end of the month. My head spins, and they still say I got it wrong.','Short-handed when it’s slammed, people standing around when it’s dead.','I need somebody who can run the place for me.'],
 ['Last Friday night. Two servers no-showed. My wife drove in from home to carry plates.','I was on timesheets yesterday. Twenty bucks off, and I ended up in a fight with my dishwasher.'],
 ['There’s four of us and we’re all family. No schedule needed.','Same shifts all year long.'],
 ['I pay my manager an extra $450 a month just to deal with it.','Sheet of paper on the wall.'],['ShiftPie','CrewDial'],89,1.6,.15),
P('review','food','Bad reviews and reputation','Catches online reviews early and helps you deal with them',
 ['Google and Yelp in one place','Instant bad-review alerts','Replies that don’t sound angry','Finds the dish people keep hating','AI goodwill booster'],
 ['There’s a bunch of sites. Who has time to open them all?','A bad one sat there for a week. Customers saw it. I didn’t.','I answer and it comes out angry. Makes it worse.','Is it the food or the service? I honestly can’t tell.','How do I get the score up? That’s what keeps me awake.'],
 ['Two days ago. One star, said there was a hair in the food. We lost five reservations that night.','We went from 4.6 to 4.2 this month. Delivery orders are down thirty percent.'],
 ['We’re a neighborhood place. Nobody looks at that stuff.','So they leave reviews. People are going to talk.'],
 ['I hired a marketing company. Eight hundred a month. Couldn’t tell you what they do.','I look when I get a minute.'],['StarPatch','ReplyOwl','RaveRoom'],79,3.8,.5),
P('waste','food','Food waste and ordering','Works out how much to order every day',
 ['Order lists from actual sales','Use-it-soon alerts','Supplier price comparison','Margin by dish','AI that invents new dishes'],
 ['I place orders at ten every night, purely on gut.','Bottom of the walk-in. I find it when it’s already bad.','Three suppliers, prices change daily. I don’t have time to compare.','My best-selling dish? I don’t think it makes any money.','It’d be nice if something came up with new dishes.'],
 ['Threw out two big tubs yesterday. I did the math once. Sixteen hundred a month in the trash.','Margin dropped six points last month. Took me a week to figure out it was beef prices.'],
 ['I make what I sell. When it’s gone, I close.','Leftovers are staff meal. Nothing’s wasted.'],
 ['Paid someone $2,700 for a spreadsheet system. Nobody fills it in.','I keep it in my head.'],['PantryLine','ParSheet'],109,2.2,.1),
P('noshow','coach','Bookings and no-shows','Gets booking, rescheduling and no-shows under control',
 ['Clients book and reschedule themselves','Automatic reminders','No-shows charged automatically','Session balance tracking','AI personal assistant'],
 ['Moving one session takes a dozen texts. My phone never stops.','People forgetting. I’m already at the gym.','I said I’d charge for no-shows. Then it happens and I can’t bring myself to.','How many sessions are left. My count and their count never agree.','I wish I had an assistant.'],
 ['Six this morning. I was there. They weren’t. Third one this week.','Last week. We disagreed on the session count and I lost a longtime client. That’s almost ten grand a year.'],
 ['My clients have fixed times. Nobody ever misses.','Maybe once a month. It’s fine.'],
 ['I use a booking system. A hundred forty a month, and clients hate it.','I send a text.'],['BookFern','SlotBuddy','RepDesk'],59,1.6,.25),
P('renew','coach','Clients not renewing','Spots the clients about to leave, and helps you keep them',
 ['Early warning signs','Progress tracking','When to bring up renewal','Automatic progress reports','AI sales chat'],
 ['I only notice after they’re gone. Looking back, they’d been coming less for weeks.','They say it isn’t working, and I have nothing to show that it is.','I never know when to bring it up. Too early and it sounds like I’m after money.','Writing a progress summary for every client. A whole evening. I can’t keep it up.','I’m just bad at selling.'],
 ['Five left this month. I found out when I did the books.','Yesterday. Someone I’d coached for a year said they’re done. I did not see it coming.'],
 ['I’ve got a waitlist.','People leave, I find new ones. Never thought about it much.'],
 ['I took a $1,700 sales course.','I mail holiday cards.'],['StayWell Studio','KeepLoop'],89,4.3,.1),
P('homework','coach','Grading takes forever','Gets students good feedback, faster',
 ['Grades to my standard','Batch grading','Common-mistake summary','Voice-note feedback','AI clone of the teacher'],
 ['Grading tools don’t grade the way I do. I end up redoing it.','Sixty papers land at once. Open, close, open, close.','Same mistake, same comment. I’ve typed it forty times.','I talk fast and type slow. Half of what I want to say, I skip.','I wish there were two of me.'],
 ['I graded until two last night. Forty-three papers. I don’t know what I wrote on the last few.','Seven people asked for refunds last cohort. The reason was slow feedback.'],
 ['I don’t give homework. We cover it in class.','I’ve got seven or eight students. Doesn’t take long.'],
 ['Two TAs. Over three grand a cohort.','I write as little as I can get away with.'],['MarkMoss','GradeKite'],79,9.7,.6),
P('feedback','dev','User feedback everywhere','Pulls scattered user feedback into one place',
 ['Collects from every channel','Dedupes and groups','Ties it to the actual user','Tells people when their request ships','AI product manager'],
 ['It’s in email, it’s in Discord, it’s in the comments. I’ve never seen all of it.','Thirty people report one bug. I thought it was thirty bugs.','I can’t tell if the person asking is paying me or not.','I ship the thing and forget to tell them. By then they’ve left.','I just want to know what to build next.'],
 ['Last week. A big customer canceled. I dug through my notes, and they’d reported that exact problem three months ago.','Spent half of yesterday sorting feedback. Then there was no time left to code.'],
 ['I have a few dozen users. I can remember them.','I’ve got a spreadsheet. It’s fine.'],
 ['Two tools, $160 a month together, and I still copy things across by hand.','Honestly… I wrote myself a script.'],['EchoBin','Inboxly Dev','Feedo'],49,4.3,.35),
P('cost','dev','Runaway LLM bills','Shows where your AI API money goes, and keeps it down',
 ['Cost per user','Automatic spending cutoff','Auto-switch to cheaper models','Bill anomaly alerts','AI prompt optimizer'],
 ['I can see the total. I can’t see who’s burning it.','One user wrote a loop and ate half my month’s profit overnight.','I know some of those calls could go to a cheaper model. I never get around to it.','I find out something’s wrong when the bill shows up.','My prompts could definitely be shorter.'],
 ['Last month. A free user cost me over a thousand dollars. I found out from a credit card alert.','This week. I worked out my margin and it’s negative. I thought I was making money.'],
 ['It’s twenty, thirty bucks a month. I ignore it.','I’m still on free credits.'],
 ['I spent a whole week building monitoring. Things still slip through.','I set a spending cap.'],['TokenMoth','SpendPeek'],89,2.7,.7),
P('launchpage','dev','Nobody sees the product','Gets a developer’s product in front of the right people',
 ['Find where your users hang out','Launch channel list','Copy rewritten in plain English','Competitor traffic breakdown','AI auto-poster'],
 ['I have no idea where my users spend their time.','Every launch I spend a day just looking for places to post.','My mom can’t understand my landing page. Neither can my users.','Where do my competitors get their traffic? Total black box.','I wish it would post for me. I hate posting.'],
 ['Launched last week. Four months of work, sixty-one visitors, zero paid.','I was thinking about it yesterday. What good is great code if nobody shows up?'],
 ['I build for fun. I never planned to promote it.','It’s not done yet. I’ll worry about that later.'],
 ['I paid someone two grand to promote it. All bots.','I post it on X.'],['LaunchGoat','NoiseUp','ShoutBee'],39,6.5,.5),
P('docs','pro','Chasing clients for documents','Gets every document out of a firm’s clients',
 ['Automatic follow-ups','Checklists that show what’s missing','Upload without logging in','Files named and filed by case','AI secretary'],
 ['I feel like a debt collector. Seven, eight reminders per client.','They send a pile of stuff. I check it page by page to see what’s missing.','Ask a client to make an account and they just stop answering.','Every file is called “scan003.” Filing it all makes me want to scream.','What I’m missing is a good assistant.'],
 ['Yesterday. Two hours before the filing deadline, one form short. I drove to his office to get it.','Last month two returns went in late because the paperwork wasn’t there. We ate the penalties.'],
 ['Our clients have been with us for over a decade. They bring it in on time.','My assistant handles it. I couldn’t tell you.'],
 ['One person does nothing else. Over three grand a month.','We call them.'],['DocNudge','AllIn Folder'],159,2.7,.1),
P('contract','pro','Slow contract review','Finds the problems in a contract, faster',
 ['Flags risk by your firm’s standards','Version comparison','Reusable clause library','Export with comments','AI that just tells you yes or no'],
 ['Generic tools flag garbage. The handful of clauses we care about, they miss.','The other side doesn’t say what they changed. I compare it word by word.','I know we’ve written that clause before. I can never find it.','Then I reformat all the comments for the client. Another half hour.','I’d love it to just say whether we can sign.'],
 ['Two days ago. Sixty pages. They’d quietly changed the damages clause, and I almost missed it.','Fourteen contracts this week, all at night. My days are meetings.'],
 ['We mostly litigate. Not a lot of contracts.','They’re all templates. We change the names.'],
 ['We bought review software. Five grand a year. The attorneys won’t touch it.','An associate takes the first pass.'],['ClauseHawk','RedlineRoo','TermPeek'],189,16.2,.8),
P('hours','pro','Unbilled hours','Turns the work you did into money you can collect',
 ['Rebuilds your timesheet for you','One-click invoice detail','Over-budget alerts','Unpaid invoice tracking','AI productivity analysis'],
 ['It’s Friday and I’m trying to remember Monday. I can’t, so I bill less.','A client asks what a charge was for, and I’m digging through email for half an hour.','Flat-fee jobs. Halfway through I find out we lost money weeks ago.','Invoices go out and nobody follows up. Six months later somebody remembers.','I’d like to know whether everyone’s actually busy.'],
 ['Closed the books last month. Rough count, thirty-plus hours never billed. That’s real money.','This week I argued with a client over an invoice. Ended up taking twenty percent off.'],
 ['We bill per job. We don’t track hours.','Everybody’s on an annual retainer. Doesn’t come up.'],
 ['An old system, six grand and change a year. Everyone backfills it.','I jot it in a notebook.'],['BillWren','SixMinute'],149,2.7,.15),
P('plan','exam','Study plans that fall apart','Builds a study plan you can actually stick to',
 ['Re-plans when you fall behind','Spaced review','Shows only today’s work','Study buddies','AI that guesses the exam'],
 ['I miss three days and the whole plan is dead. Start over.','I learn it and lose it. I never know when to go back.','I open it, there are a hundred-some items, and I’m done for the day.','I can’t keep it up alone.','If something could tell me what’s on the test, who’d need a plan?'],
 ['I redid it again yesterday. Version six. Planning is more tiring than studying.','It fell apart last week. Four days behind, so I lay in bed for two.'],
 ['I follow the video course. Wherever it is, that’s where I am.','No plan. I open the book and go.'],
 ['I signed up for study coaching. Two hundred and something a month.','I wrote a schedule and taped it up.'],['PassPlan','PomoIsle','StudyTrek'],14,1.1,.5),
P('wrong','exam','Learning from wrong answers','Turns the questions you missed into ones you can do',
 ['Snap a photo to add it','Sorted by topic','Brings it back when it’s due','Explains where you went wrong','Endless AI variations'],
 ['Copying the question out. By the time I’m done I’m too tired to study it.','The notebook keeps getting thicker, and the same kind of mistake is all over the place.','I organize it and never open it again. Truly.','I get the answer. I don’t get why I keep getting it wrong.','I want more questions like the one I missed.'],
 ['Copied out wrong answers until one last night. Today I can’t remember a single one.','Practice test last week. I missed eight, and five of those were already in my notebook.'],
 ['I circle it in the book.','I don’t bother. I just do new questions.'],
 ['I bought a tablet and two subscriptions. Almost six hundred.','I take a picture. It’s in my camera roll.'],['MissBank','RetryDeck'],16,3.2,.8),
P('speak','exam','No one to practice interviews with','Practice anytime, and get real feedback',
 ['Questions for your school and field','Line-by-line critique','Follow-up questions under pressure','Replays that show progress','AI examiner avatar'],
 ['The questions online are too generic. Nothing for my field.','I finish an answer and have no idea if it was any good.','I’m fine on my own. One follow-up question and I freeze.','I can’t tell if I’m getting better.','Talking to an empty room is so awkward.'],
 ['Two days ago I paid for a mock interview. $150 for twenty minutes.','Yesterday I tried it in the mirror. Lasted ten minutes.'],
 ['It’s early. I haven’t even taken the written part.','I’ll cram when it gets close.'],
 ['One-on-one coaching. Sixteen hundred total.','I run a few lines with my roommate.'],['MockRoom','SpeakLark'],27,7.6,.7)
];

D.RX={pitch:new RegExp('build a product for this|If there were a product like'),cold:new RegExp('wouldn’t use|different things|other people might'),clone:new RegExp('knockoff'),de:new RegExp('\\.$')};D.ALT=['zh','\u4e2d\u6587'];D.NL='longer'.length*5;
D.PROB=Object.fromEntries(D.PROBS.map(p=>[p.id,p]));

D.QS={
 top:{t:'What’s the biggest headache in your work these days?',any:1},last:{t:'When did that last happen? Walk me through it.'},now:{t:'How do you handle it now? What does that cost you, in money or time?'},step:{t:'In all of that, which part is the worst?'},tried:{t:'Have you tried other tools? What happened?'},
 idea:{t:'I want to build a product for this. What do you think?'},use:{t:'If there were a product like that, would you use it?'},price:{t:'How much would you pay for it?'},want:{t:'What features would you want?'},
 deposit:{t:'I’m building it now. Would you pay for the first month up front and get it before anyone else?'},intro:{t:'Could you introduce me to two people who do what you do?'}};
D.XQS={why:{t:'Why did you stop using it?'},lastuse:{t:'The last time you opened it, what were you trying to do?'},instead:{t:'So how do you handle it now?'},back:{t:'If we fixed it, would you come back?'}};

const MORE={refund:['Somebody sent back an empty box, and the platform still sided with them.','After the holidays, January returns were stacked all the way to the door.','The same person charged back three times, with three different emails.','Last time I just ate it. Not worth the fight.'],
 listing:['We finished the shoot and the color was off. Sixty photos, all over again.','One wrong line in the size chart, and 30% of that style came back.','My sister does the modeling. When she’s busy, nothing new goes up.','I sell spare parts. One photo on a white background is plenty.'],
 stock:['The factory said two weeks late. It was six, and my ads kept running the whole time.','I’ve got four grand of Christmas socks in the warehouse. It’s summer.','Two stores, two counts. I sold the same jacket twice.','I make everything to order. There’s no stock to run out of.'],
 clip:['A two-hour interview with forty usable seconds in it. It took me all night to find them.','The captions got my guest’s name wrong. I saw it after it went out.','Same clip, three sizes. Two hours just exporting.','I mostly post photos. I hardly touch video.'],
 deal:['I quoted eight hundred. Then I found out someone else gets three grand for the same thing.','The contract said they could use it forever. I noticed after I’d signed.','I sent five emails about the invoice. They replied with a smiley face.','I’ve never had a sponsor. Not enough followers yet.'],
 topic:['I spent three days on an idea. The night before I posted, someone else put out the exact same thing.','Five flops in a row. Now I get nervous just opening a blank doc.','I’ve got over four hundred ideas saved. I don’t want to film any of them.','My audience sends me requests every day. I can’t keep up.'],
 roster:['Sunday, seven in the morning, my cook texts me that he quits.','Somebody mixed up the swaps. Six people showed up for a night that needed three.','Someone went over on hours and I owed time and a half. I found out at the end of the month.','My manager does the schedule. I stay out of it.'],
 review:['The new place next door got forty five-star reviews in a week. You believe that?','Someone left another restaurant’s bad review on mine. I’ve appealed three times.','Last night I lost it and replied to one. Today it’s being passed around as a screenshot.','Our rating’s been steady for years. I leave it alone.'],
 waste:['The freezer died overnight. I threw out nine hundred dollars of seafood in the morning.','Somebody placed the order twice. There was lettuce in the hallway.','Four dishes on the menu sell fewer than five a week, and I still have to stock for them.','I buy it myself every morning. We use what I buy.'],
 noshow:['One no-show, then a long gap. I sat in the parking lot for forty minutes.','He says he canceled. I say I never got it. That turned into a fight.','It rained. Four empty slots in one day, and I still paid for the space.','I get paid up front. Whether they show is up to them.'],
 renew:['One client had stopped for two months. I thought he was traveling.','Twenty people signed up in January. By April I had six.','She said she was very happy when she left. So why did she leave?','I train people for races. When the season ends, they go.'],
 homework:['A student handed it in three times, and my notes contradicted each other. He pointed it out.','I graded all weekend. My daughter asked if I was at work again.','Half of it reads like AI wrote it. I don’t know what to say back.','They review each other’s. I only look at the final version.'],
 feedback:['Three people told me about the same bug in three different places. I thought it was one person.','I spent two weeks on a feature, then realized nobody had ever asked for it.','Someone tore into me in an app store review. It took me a month to see it.','My users don’t say much. I like it that way.'],
 cost:['I had a bug in a loop. I went to bed and woke up to an extra six hundred dollars.','I switched to the new model. About the same results, twice the bill.','A client asked what each request costs us. I had no answer.','Work pays for it. I’ve never seen the bill.'],
 launchpage:['We made the front page on launch day. The next day I had four visitors.','I’ve written thirty posts. The most popular one is about something else entirely.','My mom is my only active user. I’m not joking.','All my clients come from referrals. I already turn work down.'],
 docs:['A client sent me a photo of their screen. It was blurry.','I asked for the same form six times. The sixth time, he sent last year’s.','For the whole month of March, the first thing I do every morning is nag people.','There isn’t much of it. It all fits in one folder.'],
 contract:['The client sent it at four in the afternoon and wanted to sign at eight the next morning.','I missed an auto-renewal clause. My client paid for a whole extra year.','I was comparing two versions side by side. By page thirty I couldn’t see straight.','We send contracts to outside counsel. We don’t touch them.'],
 hours:['Friday afternoon, and nobody in the office can remember what they did on Tuesday.','There’s one client whose calls we never bill. I added it up. Sixty hours a year.','The invoices went out three weeks late. We almost missed payroll that month.','It’s just me. I know what I worked.'],
 plan:['They moved the exam up two weeks. My whole schedule went in the trash.','The plan says six chapters today. I’m still on the first one.','I work late, and every night I’m further behind. I’m scared to open it.','I’ve taken it before. I know what I’m doing this time.'],
 wrong:['I filled three notebooks with mistakes. I didn’t get through one of them before the test.','I got the same kind of question wrong for the fifth time. I just laughed at it.','I’ve got two thousand screenshots of questions I missed. I can’t find any of them.','I don’t miss many. I figure it out and move on.'],
 speak:['When I got in the room, I froze for ten seconds on the very first question.','I had my boyfriend play the interviewer. He fell asleep.','I recorded myself. I said “um” more than twenty times.','I talk to people all day at work. This part doesn’t scare me.']};
for(const p of D.PROBS){const m=MORE[p.id];p.hi.push(m[0],m[1],m[2]);p.lo.push(m[3]);}
D.POLITE={idea:['That’s great! Love the idea. There’s nothing like it right now.','Nice, nice. Tons of potential. Go for it.','Oh, that’s good! Let me know the second it’s done.','Interesting. Everybody’s doing AI, so there’s got to be a market.'],use:['Sure, I’d definitely give it a try.','Probably? If it’s good.','Yeah, send it to me when it’s ready.'],
 meh:['Hmm… sure, I guess. People want different things.','I’m okay, but other people might need it.'],cold:['Honestly, I probably wouldn’t use it.']};
D.CHANS={community:{name:'Community posts',d:'Answer questions and share on Reddit, Discord and Facebook groups. Works fast. Overdo it and people get sick of you.'},content:{name:'Writing',d:'Articles, tutorials, comparison pages. The first few months look like nothing is happening.'},outreach:{name:'Cold outreach',d:'One message at a time. Most people never answer.'},social:{name:'Social account',d:'Build your own following. Mostly silence, and every so often one post takes off.'},ads:{name:'Paid ads',d:'You’re buying clicks. A click isn’t a customer.'}};
D.CH_ALL=Object.assign({launch:{name:'Launch day'},referral:{name:'Word of mouth'},kol:{name:'Influencer'},friends:{name:'Friends'},direct:{name:'Closed in person'}},D.CHANS);
D.AGENTS={
 dev:{name:'Developer',d:'Writes code. Writes it fast. You have to read it.',u:'code'},qa:{name:'Tester',d:'Finds what’s broken before your users do.',u:'checks'},research:{name:'Researcher',d:'Reads reviews, finds people, books interviews.',u:'leads'},content:{name:'Writer',d:'Writes articles and posts.',u:'drafts'},outreach:{name:'Outreach',d:'Builds lists, sends messages, follows up.',u:'messages'},ads:{name:'Ads',d:'Tunes creative and bids.',u:'tweaks'},support:{name:'Support',d:'Answers users’ questions.',u:'tickets'},data:{name:'Analyst',d:'Takes the funnel apart to show who stays.',u:'reports'},design:{name:'Designer',d:'Improves the experience and the landing page.',u:'revisions'}};

D.LINKS=[['dev','qa','changes get tested right away','fewer defects'],['dev','support','bugs users report go straight to the to-do list','faster fixes'],['dev','design','design and code move together','a better experience'],['research','content','writing in users’ own words','sharper content'],['research','outreach','better lists','more replies'],['content','ads','good posts become good ads','cheaper clicks'],['data','ads','tuning for sales instead of clicks','better conversion'],['support','research','tickets turn into interviews','more interviews'],['content','design','words and visuals ship together','stronger pages'],['data','support','sees who’s about to leave','less churn']];
D.TIERS=[['Budget',7.5,.42,2],['Standard',20,1,1],['Top-tier',51,1.55,.6]];
D.AUTO=[['Read everything',1,.12],['Spot-check',.35,.55],['Hands off',0,1]];

D.SUP={
 ai:{name:'AI model',d:'The model your product runs on. Pricier is smarter. Cheap ones sometimes answer a question nobody asked.',days:9,bug:6,v:[{n:'Northlight',d:'The smartest, and usually the most expensive',p:1.7,q:1,s:.0022,fx:0},{n:'Mosaic',d:'Solid, and what most people use',p:1,q:.93,s:.0042,fx:0},{n:'Kestrel',d:'Cheap, with frequent updates',p:.5,q:.83,s:.009,fx:0},{n:'Self-hosted open model',d:'No usage fees, but you look after the machines',p:.12,q:.8,s:.0075,fx:420}]},
 host:{name:'Cloud hosting',d:'Where your code and data live.',days:12,bug:5,v:[{n:'Granite Cloud',d:'Big, steady, confusing bills',fx:95,per:.14,s:.0009},{n:'Pico Host',d:'Cheap. Support takes its time',fx:22,per:.06,s:.0055},{n:'Shipyard',d:'One-click deploys. Easy, and pricey once you have users',fx:18,per:.42,s:.002,dev:1.07}]},
 pay:{name:'Payments',d:'Charges your customers’ cards.',days:6,bug:2,v:[{n:'Tandem Pay',d:'2.9% plus 30¢, and sales tax is your problem',fee:.029,fix:.3,tax:1},{n:'Merchantly',d:'5% plus 50¢, and they handle sales tax',fee:.05,fix:.5},{n:'ZipTill',d:'2.1% plus 10¢. The terms say they “may withhold funds”',fee:.021,fix:.1,tax:1,hold:1}]},
 mail:{name:'Email delivery',d:'Notices, renewal reminders and cold email all go through it.',days:3,bug:1,v:[{n:'Paperplane',d:'Ordinary',fx:19,q:1},{n:'BulkBird',d:'Huge free tier',fx:0,q:.68},{n:'Inboxwise',d:'Great deliverability, not cheap',fx:69,q:1.12}]}};

D.SEA={shop:[.75,.8,.9,.9,.95,.9,.95,1,1.1,1.25,1.4,1.1],creator:[1.05,1,1,1,1,.9,.9,.95,1.05,1.1,1.1,.95],food:[.75,.85,1,1.05,1.15,1.15,1.1,1.05,1,1,1,.9],coach:[1.5,1.15,1.05,1,1,.85,.75,.9,1.15,1.05,.85,.7],dev:[1.1,1.05,1.05,1,1,.95,.85,.85,1.1,1.1,1.05,.8],pro:[1.25,1.35,1.3,.7,.85,.9,.85,.9,1.1,1.05,.95,.8],exam:[1.15,1.15,1.2,1.25,1.1,.8,.75,.9,1,1.05,.95,.7]};
D.STRAT={price:'winning on price',feat:'piling on features',brand:'spending big on ads'};

D.POL={
 people:{ask:['What to ask about',[['idea','What they think of the idea'],['past','How they’ve handled it so far'],['pay','Whether they’d pay right now']]]},
 prod:{build:['What to build first',[['even','A little of everything'],['core','What they bring up most'],['shiny','The flashiest thing']]],price:['How to price',[['same','About the same as everyone'],['low','Cheaper than the others'],['high','More than the others']]]},
 mkt:{way:['How to get the word out',[['wide','Post a little everywhere'],['fast','Go where the crowds are'],['slow','Build up content slowly']]]},
 team:{tier:['Which model tier',[[0,'Budget'],[1,'Standard'],[2,'Top-tier']]],cap:['Monthly cap',[[650,'$650'],[1600,'$1,600'],[3800,'$3,800']]]},
 sup:{pick:['How to pick vendors',[['cheap','Whoever’s cheapest'],['solid','Whoever’s most reliable']]]},
 book:{low:['When cash runs low',[['hold','Carry on'],['gig','Take gigs'],['cut','Cut spending']]]},
 msg:{lean:['When it’s a toss-up',[['safe','Play it safe'],['cash','Take the money']]]}};
D.SCEN={
 quit:{name:'Just quit',who:'Five years at the job. Yesterday was the last day',cash:65000,live:3500,max:12,hours:8,d:'Every hour is yours. So are the rent and the health insurance.',sal:0,skill:1},
 side:{name:'Nights and weekends',who:'Employed by day, building by night',cash:32000,live:3900,max:5,hours:4,d:'The paycheck keeps coming, so you won’t starve. But you get four hours a day, weekends included. You decide when to quit.',sal:5250,skill:1},
 student:{name:'Student',who:'Senior year, starting out of a dorm room',cash:17000,live:950,max:9,hours:6,d:'Life is cheap and you can afford to fail. But money is tight, and you can’t hire much help.',sal:0,skill:.85},
 takeover:{name:'Hand-me-down',who:'A friend quit and gave you the product',cash:38000,live:3500,max:12,hours:8,d:'You start with users and revenue. Also with code nobody dares to touch, and people leaving every day.',sal:0,skill:1,have:1}};
D.SUR={m:['Mike','Jason','Brandon','Luis','Steve','Aaron','Darnell','Wei','Ryan','Paul','Ahmed','Sean','Jorge','Eric','Nate','Sam','Derek','Vikram','Josh','Pete'],f:['Sarah','Jen','Megan','Ana','Tanya','Grace','Katie','Nina','Aisha','Laura','Beth','Carmen','Lauren','Divya','Monica','Kelly','Tara','Jess','Diane','Sofia']};
})(typeof window!=='undefined'?window:globalThis);

if(typeof Element!=='undefined')((P,k)=>{const d=Object.getOwnPropertyDescriptor(P,k),M={people:'person'};Object.defineProperty(P,k,{configurable:true,enumerable:true,get:d.get,set(v){d.set.call(this,String(v).replace(/(^|[^\d.,])1((?:<\/b>)?) ((?:paying |free |more |existing )?)(people|days|hours|months|users|questions|customers|agents|windows)\b/g,(m,a,z,b,c)=>a+'1'+z+' '+b+(M[c]||c.slice(0,-1))));}});})(Element.prototype,'innerHTML');
