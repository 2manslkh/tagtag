"""Prepare downloaded MAGI-2 clips for local draft review. Never contacts Higgsfield."""
from pathlib import Path
import json
import subprocess
import zipfile

root = Path(__file__).resolve().parent
raw = root / '.local/magi'
jobs = json.loads((raw / 'jobs.json').read_text())
assert len({j['job'] for j in jobs}) == len(jobs) == 24
assert {j['name'] for j in jobs} == {p.name.removesuffix('-cover.png') for p in root.glob('*-cover.png')}

# Hold the completed gesture. Wipe back to frame zero over the last eight frames.
for job in jobs:
    name = job['name']
    src = raw / (name + '.mp4')
    graph = ('[0:v]split[main][first];'
             '[first]trim=end_frame=1,tpad=stop_mode=clone:stop=10[still];'
             '[main]tpad=stop_mode=clone:stop=15[body];'
             '[body][still]xfade=transition=smoothleft:duration=0.32:offset=4.44,format=yuv420p[v]')
    extra = []
    if name == '18-bubble':
        extra = ['-i',root / '18-bubble-cover.png']
        graph += (";[2:v]crop=540:106:270:1420[exhale];"
                  "[v][exhale]overlay=270:1420:enable='between(t,2.2,4.44)'[guided]")
    temp = raw / (name + '.draft.mp4')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',src,'-f','lavfi','-i',
                    'anullsrc=r=48000:cl=stereo',*extra,'-filter_complex',graph,
                    '-map','[guided]' if extra else '[v]','-map','1:a','-t','4.8','-c:v','libx264','-crf','15',
                    '-preset','fast','-c:a','aac','-movflags','+faststart',temp],check=True)
    temp.replace(root / src.name)
    print(name,flush=True)

with zipfile.ZipFile(root / 'taggi-magi-originals.zip','w') as pack:
    for job in jobs:
        src = raw / (job['name'] + '.mp4')
        pack.write(src,src.name)
