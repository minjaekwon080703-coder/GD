// What the people across from you mutter while you take your time (playtest round 3: "give the enemies a murmur too").
// DRAFT lines, in each one's own voice (docs/Writing.md, sections 3 and 4). Said to Kessler; ui/barks.ts swaps the
// way they address him for the other heroes, and drops a line that only makes sense to Kessler (marked K:).
export const ENEMY_MURMURS: Record<string, string[]> = {
  'dock-thug': ['Cold one tonight. Cold every night down here.', 'Mike don’t pay me to stand around, pal.', 'Smell that? That’s the bay. You get used to it. Or you don’t.'],
  'hired-muscle': ['I ain’t mad. I’m on the clock.', 'Take your time. I get paid by the hour.', 'Two bucks a night. Plus whatever’s in your pockets.'],
  pickpocket: ['Lovely coat. Is it insured?', 'Don’t mind my hands. They wander.', 'Everything’s for sale tonight. Even you, if you stand still.'],
  'knife-man': ['Shh.', 'I like it quiet. Quiet and close.', 'Hold still. It’s tidier.'],
  'crooked-cop': ['You know what a beat cop makes? Neither does my wife.', 'Nobody files a report at this hour, pal.', 'The lieutenant says you’re a problem. I like overtime.'],
  'corner-boy': ['He’s slow! Look how slow he is!', 'This is our corner, mister. We was born on it.', 'Got a nickel? No? Then you got a problem.'],
  uniform: ['Stand where I can see you, please.', 'I’m writing all of this down. All of it.', 'Regulations give you one warning. That was it.'],
  'deacons-man': ['The Deacon prays for everyone, Mr. Kessler. Even you.', 'We’d rather this stayed quiet.', 'Hymn practice at six. I’d hate to miss it.'],
  bodyguard: ['*He cracks his knuckles, one at a time.*', 'The Deacon is busy.', 'Sit down. Stay down.'],
  dockhand: ['For Mike. Always for Mike.', 'Ain’t my pier. It’s my job.', 'Mike says jump, we jump.'],
  coyle: ['I held this pier through the strikes. I can hold it through you.', 'The men eat because of me. Think on that in the water.', 'The old man ain’t going nowhere. Neither are you, copper.'],
  choirboy: ['Tonight we sing at six. You sing?', 'In the ring there are rules. Here also, I think.', 'He took me in. I keep his door. It is simple.'],
  shaw: ['K:Go home, Walt. Just this once.', 'K:Twenty years, Walt. We had twenty good years.', 'Every night I almost remember why I’m this tired.'],
  moreau: ['Sixty-eight degrees. The bath has to be sixty-eight.', 'One more minute in the fixer. One more.', 'Don’t look at my hands. They always do that.'],
  vivian: ['Edmund would have cut that sentence in half.', 'It’s getting late, Inspector. You’re running out of night.', 'I’ve read better lies. I married a newspaper.'],
  whitcomb: ['The late edition goes at four. I’d like to be there when it does.', 'I know every man in my pressroom by name. Every one.', 'Is this going to take long? I’m expected.'],
  deacon: ['Everyone keeps a ledger, Brother Kessler. Mine is only more honest.', 'I pray for all of them at six. I’ll add you.', 'Patience is a virtue. I have a great deal of it.'],
  dewey: ['Go home, Sis. Please.', 'I took that picture. I keep telling everybody.', 'You always did count everything twice.'],
  'nobody-1': ['Where’s my hat? I had a hat.', 'Somebody stand me a drink. Anybody.'],
  'nobody-2': ['Mike’s gonna hear about this, mac.', 'I got the early shift. You know that?'],
  'nobody-3': ['This is irregular. Highly irregular.', 'I know the rule book. I know it backwards.'],
  'nobody-4': ['Ship sails at eight. I gotta be on it.', 'Every port’s the same. Every one.'],
  'nobody-5': ['Meter’s running, pal. Meter’s always running.', 'I drove the whole city tonight. Twice.'],
};
