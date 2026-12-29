import json, subprocess, shutil, re, html, math
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
ROOT = Path(__file__).resolve().parents[1]
REPO = Path(subprocess.check_output(['git','-C',str(ROOT),'rev-parse','--show-toplevel']).decode().strip())
PREFIX = ROOT.relative_to(REPO).as_posix()
TOPICS = (PREFIX + '/topics') if PREFIX != '.' else 'topics'
ROADMAP = ROOT / 'roadmap.json'
def git(*args):
    return subprocess.check_output(['git','-C',str(REPO),*args]).decode('utf-8')
def valid_review_score(score):
    return (type(score) is int and score >= 0) or (type(score) is float and math.isfinite(score) and score >= 0)

def parse(text, path):
    if not text.startswith('---\n') or '\n---\n' not in text[4:]:
        raise ValueError(f'{path}: front matter가 필요합니다')
    front, body = text[4:].split('\n---\n',1)
    meta = {}
    for line in front.splitlines():
        if not line.strip() or line.startswith('#'): continue
        key, value = line.split(':',1)
        meta[key.strip()] = value.strip().strip('"\'')
    score = int(meta.get('score',0))
    max_score = int(meta.get('max_score',100))
    if not 1 <= max_score <= 100 or not 0 <= score <= max_score:
        raise ValueError(f'{path}: max_score는 1~100, score는 0~max_score 범위의 정수여야 합니다')
    if not meta.get('id') or not meta.get('title'): raise ValueError(f'{path}: id와 title이 필요합니다')
    studied_at=meta.get('studied_at') or None
    if studied_at and not re.fullmatch(r'\d{4}-\d{2}-\d{2}',studied_at): raise ValueError(f'{path}: invalid studied_at')
    reviews = json.loads(meta.get('reviews','[]'))
    if not isinstance(reviews,list): raise ValueError(f'{path}: reviews는 배열이어야 합니다')
    for i,review in enumerate(reviews,1):
        if not isinstance(review,dict) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',str(review.get('date',''))) or not valid_review_score(review.get('score')):
            raise ValueError(f'{path}: {i}차 복습은 date(YYYY-MM-DD), score(0 이상의 유한한 수)가 필요합니다')
    return dict(id=meta['id'],title=meta['title'],category=meta.get('category','기타'),score=score,max_score=max_score,studied_at=studied_at,reviews=reviews,body=body,path=path)
def snapshot(rev=None):
    paths = git('ls-tree','--full-tree','-r','--name-only',rev,'--',TOPICS).splitlines() if rev else [str(p.relative_to(ROOT)) for p in sorted((ROOT/'topics').rglob('*.md'))]
    topics=[]
    for path in paths:
        if not path.endswith('.md'): continue
        text = git('show',f'{rev}:{path}') if rev else (ROOT/path).read_text()
        topics.append(parse(text,path))
    ids=[t['id'] for t in topics]
    if len(ids)!=len(set(ids)): raise ValueError('topic id 중복')
    return topics
def roadmap():
    if not ROADMAP.exists(): return []
    data=json.loads(ROADMAP.read_text(encoding='utf-8'))
    if not isinstance(data,dict) or not isinstance(data.get('lectures'),list):
        raise ValueError('roadmap.json: lectures 배열이 필요합니다')
    ids=set()
    result=[]
    for lecture in data['lectures']:
        if not isinstance(lecture,dict):
            raise ValueError('roadmap.json: 강의 형식 오류')
        key=lecture.get('id'); title=lecture.get('title')
        entries=lecture.get('entries')
        if not isinstance(key,str) or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',key) or key in ids or not isinstance(title,str) or not title.strip() or not isinstance(entries,list):
            raise ValueError('roadmap.json: 고유 영문 id, 제목, entries 배열이 필요합니다')
        ids.add(key)
        normalized=[]
        adjustment_days=set()
        for entry in entries:
            if not isinstance(entry,dict) or not isinstance(entry.get('date'),str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',entry['date']) or type(entry.get('score')) is not int:
                raise ValueError(f'roadmap.json: {key} 기록에는 date(YYYY-MM-DD), score(정수)가 필요합니다')
            day, score = entry['date'], entry['score']
            datetime.strptime(day,'%Y-%m-%d')
            if key == 'focus-adjustment':
                if day < '2026-12-29' or day in adjustment_days or score >= 0:
                    raise ValueError('집중도 조정은 2026-12-29부터 하루 한 건의 음의 정수로 기록합니다')
                adjustment_days.add(day)
            elif score < 0:
                raise ValueError(f'roadmap.json: {key} 점수는 0 이상이어야 합니다')
            normalized.append(dict(date=day,score=score))
        result.append(dict(id=key,title=title.strip(),entries=normalized,total_points=sum(e['score'] for e in normalized)))
    return result
def render_md(body):
    # Raw HTML is always escaped. Standard library only: headings, paragraphs,
    # lists, fenced code, bold, inline code and simple tables.
    lines=body.splitlines(); out=[]; fence=False; listing=False; table=False
    def inline(s):
        s=html.escape(s)
        s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
        return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s)
    for line in lines:
        if line.startswith('```'):
            if listing: out.append('</ul>'); listing=False
            if table: out.append('</tbody></table></div>'); table=False
            out.append('</code></pre>' if fence else '<pre><code>'); fence=not fence; continue
        if fence: out.append(html.escape(line)+'\n'); continue
        if line.startswith('|') and line.endswith('|'):
            if re.fullmatch(r'[\s|:\-]+',line): continue
            if not table: out.append('<div class="table-scroll"><table><tbody>'); table=True
            out.append('<tr>'+''.join('<td>'+inline(c.strip())+'</td>' for c in line.strip('|').split('|'))+'</tr>'); continue
        if table: out.append('</tbody></table></div>'); table=False
        if line.startswith(('- ','* ')):
            if not listing: out.append('<ul>'); listing=True
            out.append('<li>'+inline(line[2:])+'</li>'); continue
        if listing: out.append('</ul>'); listing=False
        m=re.match(r'^(#{1,6}) (.*)',line)
        if m: n=len(m[1]); out.append(f'<h{n}>{inline(m[2])}</h{n}>')
        elif line.strip(): out.append('<p>'+inline(line)+'</p>')
    if listing: out.append('</ul>')
    if table: out.append('</tbody></table></div>')
    if fence: out.append('</code></pre>')
    return ''.join(out)
def points(t):
    return t['score'] + sum(r['score'] for r in t['reviews'])
def build():
    current=snapshot(); lectures=roadmap(); events=[]; previous={}; commit_days=set()
    if not current:
        raise RuntimeError('No study topics found; refusing to publish an empty dashboard')
    try: commits=git('log','--first-parent','--reverse','--format=%H %cI','HEAD','--',TOPICS).splitlines()
    except subprocess.CalledProcessError: commits=[]
    current_by_id={t['id']:t for t in current}
    for row in commits:
        rev,stamp=row.split(' ',1)
        day=datetime.fromisoformat(stamp).astimezone(ZoneInfo('Asia/Seoul')).date().isoformat()
        commit_days.add(day)
        topics=snapshot(rev)
        scores={t['id']:t['score'] for t in topics}; lookup={t['id']:t for t in topics}
        for key in sorted(set(previous)|set(scores)):
            before=previous.get(key,0); after=scores.get(key,0)
            if before==after: continue
            first=key not in previous and key in scores
            actual=(current_by_id.get(key,{}).get('studied_at') or day) if first else day
            events.append(dict(date=actual,title=lookup.get(key,current_by_id.get(key,{})).get('title',key),
                               before=before,after=after,delta=after-before,commit=rev[:7],kind='study'))
        previous=scores
    if not commits:
        for t in current:
            if t['score']:
                events.append(dict(date=t.get('studied_at') or datetime.now(ZoneInfo('Asia/Seoul')).date().isoformat(),
                                   title=t['title'],before=0,after=t['score'],delta=t['score'],kind='study'))
    for t in current:
        running=t['score']
        for i,r in enumerate(t['reviews'],1):
            events.append(dict(date=r['date'],title=t['title'],before=running,after=running+r['score'],delta=r['score'],kind='review',review_number=i))
            running+=r['score']
    for lecture in lectures:
        running=0
        for entry in lecture['entries']:
            events.append(dict(date=entry['date'],title=lecture['title'],before=running,after=running+entry['score'],delta=entry['score'],kind='roadmap'))
            running+=entry['score']
    events.sort(key=lambda e:(e['date'],{'study':0,'review':1,'roadmap':2}[e['kind']],e['title']))
    changes={}
    for e in events: changes[e['date']]=changes.get(e['date'],0)+e['delta']
    daily={}; total=0
    for day in sorted(set(changes)|commit_days):
        total+=changes.get(day,0)
        daily[day]=total
    for t in current:
        t['total_points']=points(t)
        t['html']=render_md(t.pop('body'))
    out=REPO/'study'; out.mkdir(exist_ok=True)
    for p in (ROOT/'web').iterdir(): shutil.copy2(p,out/p.name)
    (out/'data.json').write_text(json.dumps(dict(topics=current,lectures=lectures,history=[dict(date=k,total=v) for k,v in sorted(daily.items())],events=events),ensure_ascii=False))
    (out/'.nojekyll').touch()
    print(f'Built {len(current)} topics, {len(lectures)} roadmap lectures, {len(events)} score changes -> {out}')
if __name__=='__main__': build()
