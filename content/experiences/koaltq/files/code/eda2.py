import pandas as pd, re, sys, os
B=sys.argv[1]; tr=pd.read_pickle(f"{B}/../tr.pkl"); te=pd.read_pickle(f"{B}/../te.pkl")
def rep(name, mask, target, d=tr):
    m=mask.fillna(False); t=d.label.eq(target)
    tp=(m&t).sum(); p=m.sum(); r=t.sum()
    print(f"{name}: 해당 {p}건, 그중 {target} {tp} → 정밀도 {tp/max(p,1):.2f}, 재현율 {tp/max(r,1):.2f}")
    print('   해당건 라벨분포', d[m].label.value_counts().to_dict())
a=tr.alt_text.fillna('').str.strip()
ext=a.str.contains(r'\.(jpe?g|png|gif|bmp|webp|svg|hwp|pdf)\s*$',case=False)
rep('H1 확장자로 끝남',ext,'파일명형')
fn=ext|a.str.contains(r'(_수정|_원본|_복제본|복제_|_v\d|_최종|^[A-Za-z0-9_\-]+\d+[A-Za-z0-9_\-]*$)')
rep('H1b 확장자 or 파일관리흔적',fn,'파일명형')
print('파일명형 alt 예시', tr[tr.label=='파일명형'].alt_text.head(12).tolist())
stop={'이미지','사진','그림','배너','배너이미지','image','img','*','-','.','아이콘','icon','로고','photo','썸네일','thumbnail','bg','이미지 없음','noimage','no image'}
mean=a.str.lower().isin(stop)
rep('H2 상투어 목록',mean,'무의미형')
mean2=mean|a.str.contains(r'^(\d+|[ㄱ-ㅎ]|.*(배너|메인|비주얼|버튼)\s*이미지\d*|비주얼\d*|<!--.*|external_image|슬로건)$',regex=True)
rep('H2b 상투어+패턴',mean2,'무의미형')
print('무의미형 alt 예시', tr[tr.label=='무의미형'].alt_text.tolist())
ld=tr.link_dest.fillna('')
inld=(a!='')&tr.in_link&pd.Series([ (x!='' and x.replace(' ','') in y.replace(' ','')) for x,y in zip(a.str.replace(r'\s*(이미지|아이콘)$','',regex=True),ld)],index=tr.index)
rep('H3 링크 안 + alt가 link_dest에 포함',pd.Series(inld,index=tr.index),'중복형')
ctx=[(x!='' and len(x)>=4 and x in y) for x,y in zip(a,tr.context_text.fillna(''))]
rep('H3b alt가 context_text에 포함(4자 이상)',pd.Series(ctx,index=tr.index),'중복형')
print('\n빈 alt 라벨분포', tr[a==''].label.value_counts().to_dict())
print('빈 alt & in_link', tr[(a=='')&tr.in_link].label.value_counts().to_dict(), '빈 alt & not in_link', tr[(a=='')&~tr.in_link].label.value_counts().to_dict())
print('\nin_link별 라벨 비율'); print(pd.crosstab(tr.label,tr.in_link,normalize='columns').round(3))
print('장식오용형 alt 예시', tr[tr.label=='장식오용형'].alt_text.tolist())
print('무관형 예시', tr[tr.label=='무관형'][['alt_text']].head(8).alt_text.str[:60].tolist())
# CTA
cta=a.str.lower().isin({'go','more','더보기','전체보기','상세안내','다운로드','바로가기','자세히보기','more+','+','상세보기'})
rep('H5 CTA 문구',cta,'불충분형')
# images
def sig(p):
    try: h=open(p,'rb').read(12)
    except: return 'missing'
    if h[:3]==b'\xff\xd8\xff': return 'jpeg'
    if h[:8]==b'\x89PNG\r\n\x1a\n': return 'png'
    if h[:4]==b'GIF8': return 'gif'
    if h[:4]==b'RIFF': return 'webp'
    if b'<svg' in open(p,'rb').read(400) or h[:5]==b'<?xml': return 'svg'
    return 'other'
for n,d,sub in [('train',tr,'koaltq_train/koaltq_train'),('test',te,'koaltq_test_public/koaltq_test_public')]:
    s=d.image_file.map(lambda f: sig(f"{B}/{sub}/images/{f}"))
    print(n,'이미지 형식',s.value_counts().to_dict())
    d['fmt']=s
from PIL import Image
def size(p):
    try:
        with Image.open(p) as im: return im.size
    except Exception: return None
sz=tr.image_file.map(lambda f: size(f"{B}/koaltq_train/koaltq_train/images/{f}"))
tr['w']=sz.map(lambda x: x[0] if x else None); tr['h']=sz.map(lambda x: x[1] if x else None)
tr['area']=tr.w*tr.h
print('라벨별 이미지 면적 중앙값(px)', tr.groupby('label').area.median().round(0).to_dict())
bd=pd.read_csv(f"{B}/경계사례_20261013.csv")
print('경계사례 분할별',bd['분할'].value_counts().to_dict(),'유형별',bd['유형'].value_counts().to_dict())
tr.to_pickle(f"{B}/../tr.pkl")
