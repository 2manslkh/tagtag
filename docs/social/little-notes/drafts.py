"""Build an isolated, local Clipper draft catalog. No release or delivery creation."""
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
from clipper import posting
import csv, json, os, subprocess, sys, zipfile

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
LOCAL = ROOT / '.local'
CATALOG = LOCAL / 'tagtag.sqlite3'
START = datetime(2026, 12, 18, tzinfo=ZoneInfo('Asia/Singapore'))
TRACKS = [
    ['Hot Cocoa Swing — Peaceful Reveries','Snowman — Sia','Shounenki — Tetsuya Takeda'],
    ['Aura Farming — Mustafa Saboori','Hot Cocoa Swing — Peaceful Reveries','Training Season (Live from the Royal Albert Hall) — Dua Lipa'],
    ['Snowman — Sia','Shounenki — Tetsuya Takeda','Hot Cocoa Swing — Peaceful Reveries']
]

REVIEW = {'01': 'The yawn adds a mouth.',
          '04': 'The ears fold into the head briefly during the flop.',
          '07': 'The sprint adds a fluffy tail.',
          '10': 'The ears droop like a puppy at the end.',
          '13': 'The envelope reveal adds eyes, cheeks and a mouth.',
          '14': 'The nighttime background and upright ears change the look.',
          '15': 'The jump crosses the headline and adds a smile.',
          '17': 'The shirts stack up to the headline.',
          '20': 'The running pose changes the ear shape.',
          '21': 'The two characters overlap around the planet.',
          '22': 'The last bite adds a mouth.',
          '26': 'The celebration changes the face.',
          '27': 'The pointing pose adds a finger and a smile.',
          '28': 'The sun reveal changes the face.',
          '29': 'The ears briefly cross the headline.',
          '30': 'The ears fold forward at the end.',
          '32': 'The fireworks pass behind the title.'}

def validate_reel(media, digest):
    folder = LOCAL / media.stem
    report = folder / 'loop-check.json'
    if not report.exists() or json.loads(report.read_text())['sha256'] != digest:
        subprocess.run([sys.executable, posting.ROOT / 'scripts/check_video_loop.py',
                        media, '--output-root', folder], check=True, stdout=subprocess.DEVNULL)
    data = json.loads(report.read_text())
    assert data['sha256'] == digest and data['boundary_signal_check'] == 'passed'
    assert data['frames'] == 120 and data['frame_rate'] == 25
    stream = next(x for x in posting.probe(media)['streams'] if x['codec_type']=='video')
    assert (stream['width'], stream['height'], stream['codec_name']) == (1080,1920,'h264')

def build():
    entries = []
    for i, line in enumerate(Path('copy.txt').read_text().splitlines()):
        key, sound, cue, caption = line.split('|')
        cover, = ROOT.glob(key+'-*.png')
        reel = cover.stem.endswith('-cover')
        media = cover.with_name(cover.name.replace('-cover.png','.mp4')) if reel else cover
        digest = posting.digest(media)
        assert reel == bool(sound) == bool(cue)
        png = cover.read_bytes()
        assert int.from_bytes(png[16:20],'big') == 1080
        assert int.from_bytes(png[20:24],'big') == (1920 if reel else 1350)
        if reel:
            validate_reel(media,digest)
        date = START + timedelta(days=i//3,hours=(8,14,20)[i%3])
        entries.append(dict(slot=date.isoformat(), account='@tagtag__co', state='DRAFT',
                            kind='Reel' if reel else 'Still', media=media.name, image=cover.name,
                            caption=caption, review=REVIEW.get(key, ""), cue=cue, music=' / '.join(TRACKS[int(sound)]) if reel else '',
                            sha256=digest))
    assert len(entries)==len({e['sha256'] for e in entries})==len({e['caption'] for e in entries})==42
    assert sum(e['kind']=='Reel' for e in entries)==24
    return entries

def save(entries):
    assert CATALOG.resolve()!=posting.DB.resolve()
    with posting.database(CATALOG) as db:
        for table in ('releases','deliveries','api_jobs'):
            assert db.execute(f'SELECT count(*) FROM {table}').fetchone()[0]==0
        db.execute("""CREATE TABLE IF NOT EXISTS instagram_drafts(
            slot TEXT PRIMARY KEY, account TEXT CHECK(account='@tagtag__co'),
            state TEXT CHECK(state='DRAFT'), draft TEXT NOT NULL)""")
        db.executemany('INSERT OR REPLACE INTO instagram_drafts VALUES (?,?,?,?)',
                       [(e['slot'],e['account'],e['state'],json.dumps(e)) for e in entries])
        assert db.execute('SELECT count(*) FROM instagram_drafts').fetchone()[0]==42
    with open('calendar.csv','w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f, fieldnames=entries[0],lineterminator='\n')
        writer.writeheader()
        writer.writerows(entries)
    data=json.dumps(entries,ensure_ascii=False).replace('<','\\u003c')
    Path('index.html').write_text(Path('template.html').read_text().replace('/*DRAFTS*/', data))
    with zipfile.ZipFile('tagtag-drafts.zip','w',zipfile.ZIP_DEFLATED) as pack:
        for name in ['index.html','calendar.csv']+sorted({e[k] for e in entries for k in ('image','media')}):
            pack.write(name)
    print('42 drafts · 24 checked loops · 18 stills · zero delivery jobs')

if __name__=='__main__':
    save(build())
