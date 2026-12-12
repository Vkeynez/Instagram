import asyncio, os, html, subprocess, edge_tts
LINES = {
 'horror': ("Horror story", "I live alone. But every night at three A M... something knocks. And last night, it knocked from inside the wardrobe."),
 'kids': ("Kids", "Let's count to five, with the blob! One! One sunny sun! Two! Two bouncy balloons!"),
 'explainer': ("Explainer", "Ever feel worse after hitting snooze? Waking in the middle of a sleep cycle can leave you groggy. Scientists call it sleep inertia."),
}
# (voice id, label, which lines, style tweaks)
VOICES = [
 ('en-US-GuyNeural','Guy (US male, deep, classic narrator)',['horror','explainer'],{'horror':('-12%','-6Hz')}),
 ('en-US-ChristopherNeural','Christopher (US male, warm, documentary)',['horror','explainer'],{'horror':('-10%','-4Hz')}),
 ('en-US-DavisNeural','Davis (US male, calm, storyteller)',['horror'],{}) ,
 ('en-US-EricNeural','Eric (US male, smooth)',['horror','explainer'],{'horror':('-10%','-4Hz')}),
 ('en-US-RogerNeural','Roger (US male, mature)',['horror','explainer'],{'horror':('-10%','-4Hz')}),
 ('en-US-SteffanNeural','Steffan (US male, serious)',['horror'],{'horror':('-10%','-4Hz')}),
 ('en-US-AndrewNeural','Andrew (US male, friendly, podcast)',['explainer','kids'],{}),
 ('en-US-BrianNeural','Brian (US male, casual, YouTube style)',['explainer','kids'],{}),
 ('en-US-AriaNeural','Aria (US female, expressive, the popular one)',['horror','explainer','kids'],{'horror':('-10%','-2Hz')}),
 ('en-US-JennyNeural','Jenny (US female, friendly assistant)',['explainer','kids'],{}),
 ('en-US-AvaNeural','Ava (US female, natural, conversational)',['explainer','kids'],{}),
 ('en-US-EmmaNeural','Emma (US female, cheerful)',['explainer','kids'],{}),
 ('en-US-MichelleNeural','Michelle (US female, warm)',['explainer','kids'],{}),
 ('en-US-AnaNeural','Ana (US child voice, for kids reels)',['kids'],{}),
 ('en-GB-RyanNeural','Ryan (UK male, documentary)',['horror','explainer'],{'horror':('-10%','-4Hz')}),
 ('en-GB-ThomasNeural','Thomas (UK male, calm)',['horror','explainer'],{'horror':('-10%','-4Hz')}),
 ('en-GB-SoniaNeural','Sonia (UK female, polished)',['horror','explainer','kids'],{'horror':('-10%','-2Hz')}),
 ('en-GB-LibbyNeural','Libby (UK female, bright)',['kids','explainer'],{}),
 ('en-GB-MaisieNeural','Maisie (UK young girl, for kids reels)',['kids'],{}),
 ('en-IN-PrabhatNeural','Prabhat (Indian English male)',['horror','explainer'],{'horror':('-10%','-4Hz')}),
 ('en-IN-NeerjaNeural','Neerja (Indian English female)',['explainer','kids'],{}),
 ('en-AU-WilliamMultilingualNeural','William (Australian male)',['horror','explainer'],{'horror':('-10%','-4Hz')}),
]
FAILED=[]
async def one(v, key, rate, pitch, out):
    if os.path.exists(out) and os.path.getsize(out) > 2000: return
    for attempt in range(3):
        for r, p in ((rate, pitch), ('+0%', '+0Hz')):
            try:
                await edge_tts.Communicate(LINES[key][1], v, rate=r, pitch=p).save(out); return
            except Exception as e:
                await asyncio.sleep(1.5)
    FAILED.append((v, key)); 
    if os.path.exists(out): os.remove(out)
async def main():
    jobs, rows = [], {k: [] for k in LINES}
    for v, label, keys, tw in VOICES:
        for k in keys:
            rate, pitch = tw.get(k, ('+0%','+0Hz'))
            if k == 'kids': rate, pitch = ('+4%','+0Hz')
            f = f"mp3/{k}_{v.replace('en-','').replace('Neural','').replace('Multilingual','')}.mp3"
            jobs.append(one(v, k, rate, pitch, f)); rows[k].append((label, f, 'neural'))
    for i in range(0, len(jobs), 2): await asyncio.gather(*jobs[i:i+2])
    for k in rows: rows[k]=[r for r in rows[k] if os.path.exists(r[1])]
    print('failed:',FAILED)
    # old Mac voices for comparison
    for k, label, vv in [('horror','Mac "Daniel" (what the reels used before)','Daniel'),('kids','Mac "Samantha" (what the kids reel used before)','Samantha'),('explainer','Mac "Samantha" (what the explainer used before)','Samantha')]:
        f = f"mp3/{k}_OLD_Mac_{vv}.mp3"; subprocess.run(['say','-v',vv,'-o','/tmp/_v.aiff',LINES[k][1]],check=True)
        subprocess.run([os.path.expanduser('~/Insta/canvas/node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'),'-y','-loglevel','error','-i','/tmp/_v.aiff',f],check=True)
        rows[k].insert(0,(label,f,'old'))
    h = ['<!doctype html><meta charset=utf-8><title>Voice samples</title><style>body{font-family:system-ui;max-width:860px;margin:30px auto;padding:0 16px;background:#17141f;color:#eee}h1,h2{color:#FFD23F}.r{display:flex;align-items:center;gap:14px;padding:8px 0;border-bottom:1px solid #333}.r span{flex:1}audio{height:36px}.old span{color:#ff8fa0}p.q{background:#2a2140;padding:12px;border-radius:10px;color:#cfc8ff}</style><h1>Voice samples</h1><p>Same lines, different voices. The red ones are the old Mac voices you did not like. Tell me your top 2 for each type.</p>']
    for k,(title,text) in LINES.items():
        h.append(f'<h2>{title}</h2><p class=q>{html.escape(text)}</p>')
        for label,f,kind in rows[k]:
            h.append(f'<div class="r {"old" if kind=="old" else ""}"><span>{html.escape(label)}</span><audio controls preload=none src="{f}"></audio></div>')
    open('index.html','w').write('\n'.join(h))
    print(sum(len(v) for v in rows.values()),'samples')
asyncio.run(main())
