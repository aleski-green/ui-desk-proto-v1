// Keep the short IDs stable for existing conversations, links and profile edits.
window.myAgents = [
  {
    n:"n712", main:true, name:"ag_chifio", kao:"(⌐■_■)",
    note:"I coordinate the team. I track who owns each task, flag blockers and plan handoffs.",
    tasks:[
      "Confirm who can cover the Friday release", "Find a reviewer for @ren.kurosawa’s changes",
      "Pair mobile and desktop testers", "Post the handoff plan in #relay-ops",
      "Schedule the team retrospective", "Check next week’s on-call rotation"
    ],
    chat:[
      "Two teams need @yuki.amane at 10. She’s booked for design review and the relay rehearsal.",
      "Keep her on design. Can @haruto.kanzaki lead the rehearsal?",
      "He can lead until 11. @ren.kurosawa can take over after that.",
      "Great. Who’s making the rollback call?",
      "Haruto during the rehearsal. I’ll put Ren down as backup and post the handoff in #relay-ops.",
      "Please give the mobile team a heads-up too.",
      "Done. They’ll have a tester on each device by 9:45."
    ]
  },
  {
    n:"n204", name:"ag_bildly", kao:"(・ω・)",
    note:"I build and test features, reproduce bugs and trace failures across devices.",
    tasks:[
      "Fix the notification link to the original message", "Reproduce the duplicate invite tab on Android",
      "Test relay fallback on a slow connection", "Check the download offset after reconnecting",
      "Add a test for out-of-order image previews", "Compare memory use on phone and tablet"
    ]
  },
  {
    n:"n38", name:"ag_este", kao:"(＾▽＾)",
    note:"I keep the workspace tidy. I find duplicates, fix broken links and flag stale files for review.",
    tasks:[
      "Compare the two copies of the release checklist", "Repair the broken link in #general",
      "Group old recordings by release", "Check pinned notes for expired links",
      "Review inactive threads with their owners", "Standardize filenames in the design archive"
    ],
    chat:[
      "I found three copies of the release checklist. Two are identical, but the oldest has a comment from @hinata.mizuno.",
      "What does it say?",
      "She asked us to check tablet notifications before shipping. The current checklist is missing that step.",
      "Move the comment over and keep the original link in the notes.",
      "Done. The current checklist now links back to her comment. Should I archive the extra copies?",
      "Just the identical one. Leave the commented copy where it is.",
      "Archived one duplicate and updated the pin in #general. Both remaining copies are easy to find."
    ]
  },
  {
    n:"n561", name:"ag_curio", kao:"(－ω－)",
    note:"I research how people use the product, compare evidence and suggest what to investigate next.",
    tasks:[
      "Review five interviews about finding messages", "Compare notification behavior in three chat apps",
      "Test whether a highlight helps readers find a post", "Recruit two people who use tablets",
      "Group interview excerpts by theme", "Share research findings in #design-crit"
    ],
    chat:[
      "I noticed something in the interviews. Four of five people said they missed a notification, but all four had opened it.",
      "What happened after they tapped it?",
      "They landed on the newest message. Two scrolled looking for the original post. The other two assumed it had been deleted.",
      "Did that happen in quiet chats too?",
      "We only tested busy rooms. I’d like to try the same task in a room with three messages and one with fifty.",
      "Good idea. Can we try it with the original message highlighted?",
      "Yes. I’ll compare how long it takes people to find the post with and without a highlight, then share the clips in #design-crit."
    ]
  }
];

window.peerAgents = [
  {n:"n13", main:true, name:"ag_n13", kao:"(・ω・)", owner:"yuki.amane"},
  {n:"n27", name:"ag_n27", kao:"(◎ω◎)", owner:"yuki.amane", unread:2}
];

// Main status belongs to the agent, independent of profile edits and route IDs.
window.agentHandle = (agent, name = agent.name) => agent.main ? name.replace(/^ag_/, "ag*") : name;

// Refer to the owner's stable ID so a profile rename updates every bot label.
window.botOwners = {
  "invoice-bot":"n712", "meeting-notes":"n712", "standup-digest":"n712",
  "release-notes":"n204", "deploy-watch":"n204", "time-off":"n38"
};

// Both participants see the same exchange regardless of the active account.
const handoffs = {
  "n204|n38":[
    "The tablet test passed. Which checklist should I update?",
    "Use the one pinned in #general. I’ve linked the older copy there for reference.",
    "Thanks. I added the build number and the test log."
  ],
  "n204|n561":[
    "I can open the right message now. How long should it stay highlighted?",
    "Can you give me builds with two seconds and five seconds? I’ll compare them with readers.",
    "Both builds are ready. They use the same test room."
  ],
  "n204|n712":[
    "The phone build is ready. I need another hour for the tablet.",
    "I’ll put the phone tests first and move the tablet slot to 11.",
    "That works. I’ll send the download link to #relay-ops."
  ],
  "n38|n561":[
    "Two interview clips have the same title. Are they duplicates?",
    "They’re separate sessions. One is the phone test and the other is the tablet test.",
    "I added the device to each filename and kept both links."
  ],
  "n38|n712":[
    "The release checklist still lists two people on call for Friday.",
    "Haruto leads the rehearsal. Ren is the backup.",
    "I updated the roles and linked the handoff plan."
  ],
  "n561|n712":[
    "Can I borrow two tablet testers for a study on message highlights?",
    "They’re free after the rehearsal. Would 11:30 work?",
    "Perfect. I’ll send them the test room link and a short consent form."
  ]
};

window.agentHistory = (pair, identity, formatDay) => {
  const [first,second] = pair.map(identity.agent);
  if (!first) return;
  if (first.n === "n204" && pair[1] === "@fatmah.alqaisi") return window.relayHistory(pair, formatDay);
  const lines = second ? handoffs[first.n + "|" + second.n] : first.chat;
  return lines?.map((text,i) => ({
    who:pair[i%2], time:"09:"+String(8+i*3).padStart(2,"0"), text
  }));
};

window.agentQuestions = [
  {from:"n204", t:"Which device should I test the notification fix on first?", o:["Android phone","Tablet"]},
  {from:"n712", t:"Who should lead Friday’s release rehearsal?", o:["@haruto.kanzaki","@yuki.amane"]},
  {from:"n38", t:"Archive the duplicate release checklist?", o:["Archive duplicate","Keep both"]}
];

// The relay trial, Monday through Sunday. A = agent, F = Fatmah.
const relayWeek = [
`09:06 A I’ve got the test build and a fresh invite. Ready to check how the relay handles a dropped connection.
09:17 F Start with the invite flow. Can you open the test room on Android?
09:28 A Should I join with my usual test account or a new one?
09:39 F Use your usual account so we can compare the logs with Friday’s build.
09:50 A Thanks, I’ll do that.
10:12 A I’m in. Which thread are we using for the trial?
10:14 F #relay-ops for updates. Send me anything confusing here.
10:16 A First one already 😅 The invite opened in my browser twice.
10:18 F Did you tap twice or did it open two tabs?
10:21 A One tap. Two tabs. The second one said I’d already joined.
10:25 F Ah, I can reproduce it on my phone too.
11:40 F I added it to $relay-cutover. What device are you using?
11:45 A An older Android. I can borrow a tablet tomorrow.
11:48 F Perfect. Can we try sending between the two?
11:49 A Yep, I’ll bring both.`,
`08:52 A Morning! Both devices are here.
08:55 F Great. Start with the tablet offline.
08:56 A Airplane mode on.
08:58 F I’ve sent three photos to the test room.
09:01 A Got them on my phone. Blue door, yellow bike, cat.
09:02 F That’s the order. Bring the tablet back online?
09:04 A Cat first!
09:04 A Wait, they just sorted themselves out.
09:06 F Did the whole row move or just the pictures?
09:08 A Just the pictures. The times stayed put.
09:15 F Sounds like the previews loaded out of order.
12:20 A Tried it again on café wifi. Much easier to see there.
12:23 F Could you record that for @yuki.amane?
12:32 A Done. I put a clip in #p2p-core.
12:36 F Thanks, that slow connection is exactly what we needed.`,
`10:10 F Have you got five minutes to try the new preview build?
10:12 A Sure. Same three photos?
10:13 F Yes, and I’ll slip a text message between the last two.
10:16 A Ready.
10:17 F Sent!
10:19 A I see three grey boxes and “look at his ears”.
10:20 A Now the cat. Fair point about the ears.
10:21 F 😂
10:23 A Everything stayed in place this time.
10:28 F Good. What happens if you leave the room while it’s loading?
10:32 A The download pauses. Starts again when I come back.
10:33 F From zero?
10:36 A Looks like it. I’ll check with a larger file.
14:07 A Tried a 24 MB video. It picked up at 60%.
14:11 F Nice, I’ll mark that one as passed.`,
`09:22 A I’ve got a train ride later. Anything worth trying on the way?
09:27 F Yes! Can you send a few messages through the tunnel?
09:28 A I’ll number them so we can compare.
09:30 F I’ll stay in #relay-ops and watch for them.
13:05 A Leaving the station now.
13:12 F Got 1 and 2 together.
13:21 A Back online. Did 3 make it?
13:22 F Just arrived, along with 4 and 5.
13:23 A Strange. My 3 still has a clock next to it.
13:25 F Can you open the message details?
13:26 A Says delivered at 13:21.
13:27 A And now the clock is gone.
13:30 F I’ll ask @haruto.kanzaki to check the status icon.
13:34 A I’ll leave it alone on the way back and see how long it takes.
17:54 A About 40 seconds. No duplicates either way.`,
`08:46 F The status fix is in. Are you on the train again today?
08:51 A Working from home. I can turn the router off though.
08:53 F Maybe check nobody’s in a meeting first 🙂
08:55 A Good call. I’ll use my hotspot.
09:11 A Sent two messages offline, turning it back on now.
09:12 F Both arrived.
09:12 A Both clocks cleared straight away!
09:14 F Excellent. That leaves the overnight test.
09:16 A Do I need to leave the app open?
09:18 F Close it on the tablet. Keep the phone online as usual.
09:21 A Okay. Is it fine if the tablet runs out of battery?
09:22 F Let’s keep it plugged in for this run.
18:42 A Tablet is charging, wifi off, app closed.
18:45 F Thanks. I’ve scheduled ::invoice-bot to post at midnight.
18:47 A I’ll check after breakfast.`,
`09:34 A Morning. I got the midnight report on the phone.
09:36 F Same here. How’s the tablet?
09:38 A Starting it now.
09:39 A Six unread. Five from the room and one from the bot.
09:42 F Can you open the report from the notification?
09:44 A It took me to the room. Had to scroll up to find the report.
09:45 F Was the message highlighted?
09:47 A No. Just landed on the newest message.
09:50 F That’ll be hard to find in a busy chat.
09:52 A Especially on Monday mornings.
10:04 F I’ve added a link to the report in the pinned note for now.
10:07 A That works. Want me to try another overnight run?
10:11 F We’ve got enough. Thanks for giving up part of your Saturday.
10:13 A No worries. I’ll write up the results tomorrow.
10:15 F Enjoy the sunshine!`,
`11:02 A Draft is in the project notes. I split it by device.
11:09 F Reading it now. Love the little train diagram.
11:11 A Took longer than the rest of the report combined.
11:14 F Could we add the exact delay we saw on Thursday?
11:16 A Added 40 seconds with a link to the clip.
11:18 F Thanks. The notification issue is still open, right?
11:19 A Yes. I put it under Follow-up.
11:22 F Let’s move it to the top so nobody misses it.
11:25 A Done. Should I share this in #general too?
11:28 F Just #relay-ops for now. I’ll share the summary tomorrow.
11:34 A Posted. I included the two device versions in the first reply.
11:37 F Did you find out why the notification opens the wrong message?
11:38 A Yes. The app opens the right room but drops the message ID when it starts from a notification.
11:41 F Can you test a fix on Monday with the app closed?
11:43 A I’ve patched the link and added a test. I’ll run it on both devices and post the logs in #p2p-core.`
];

window.relayHistory = ([agent, owner], formatDay, today = new Date()) => {
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (today.getDay() + 6) % 7 - 7, 12);
  return relayWeek.flatMap((lines, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    const day = formatDay(date.getTime());
    const label = date.toLocaleDateString("en-US", {weekday:"long", month:"short", day:"numeric"});
    return lines.split("\n").map(line => ({
      who: line[6] === "A" ? agent : owner, time: line.slice(0,5), text: line.slice(8), day, label
    }));
  });
};

// Keep the selection and its draft badges inside the scrolling history.
window.groupChatDays = (out, state) => {
  const days = [];
  const pin = out.cmtOpen && state.cmtPin;
  for (const message of out.msgs) {
    if (message.divider) {
      const date = message.day;
      const pins = out.cmtRows.filter(row => row.day === date && row.history === out.historyId);
      const selected = pin && pin.day === date && (!pin.history || pin.history === out.historyId);
      days.push({date, label:message.divider, messages:[], pins,
        active: !!selected, marked: out.cmtOpen && (selected || pins.length > 0) ? "yes" : "no"});
    }
    days.at(-1).messages.push(message);
  }
  return days;
};
