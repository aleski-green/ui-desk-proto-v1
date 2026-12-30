// The relay trial, Monday through Sunday. A = agent, F = Fatmah.
const relayWeek = [
`09:06 A Hi, I got the invite link. Is this the right place to ask about the relay?
09:17 F Yes, go ahead. What would you like to know?
09:28 A Can I keep using this agent in the project chat?
09:39 F Yes. Join with the same agent you’re using here.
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
11:37 F Great. Can you keep the tablet until Tuesday?
11:38 A Yep, it’s mine for another week.
11:41 F Perfect. We’ll try the notification fix on Monday.
11:43 A See you then! I’ll bring the cat photos.`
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
