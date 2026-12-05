import pandas as pd, numpy as np, sys
B=sys.argv[1]; tr=pd.read_pickle(f"{B}/../tr.pkl")
a=tr.alt_text.fillna('').str.strip(); ld=tr.link_dest.fillna('')
h3=pd.Series([(x!='' and x.replace(' ','') in y.replace(' ','')) for x,y in zip(a.str.replace(r'\s*(이미지|아이콘)$','',regex=True),ld)],index=tr.index)&tr.in_link
print('H3 해당건 라벨', tr[h3].label.value_counts().to_dict())
for t in [5000,10000,20000,40000]:
    small=tr.area<t
    print(t,'작은그림', tr[h3&small].label.value_counts().to_dict(),' 큰그림', tr[h3&~small].label.value_counts().to_dict())
fn=a.str.contains(r'\.(jpe?g|png|gif|bmp|webp|svg|hwp|pdf)\s*$',case=False)|a.str.contains(r'(_수정|_원본|_복제본|복제_|_v\d|_최종|^[A-Za-z0-9_\-]+\d+[A-Za-z0-9_\-]*$)')
stop={'이미지','사진','그림','배너','배너이미지','image','img','*','-','.','아이콘','icon','로고','photo','썸네일','thumbnail','bg','noimage'}
mn=a.str.lower().isin(stop)|a.str.contains(r'^(\d+|[ㄱ-ㅎ]|.*(배너|메인|비주얼|버튼)\s*이미지\d*|비주얼\d*|<!--.*|external_image|슬로건)$')
pred=pd.Series('적절',index=tr.index)
pred[h3&(tr.area>=10000)]='불충분형'
pred[h3&(tr.area<10000)]='중복형'
pred[mn]='무의미형'; pred[fn]='파일명형'
labs=['적절','무의미형','파일명형','중복형','장식오용형','불충분형','무관형']
def f1(y,p,c):
    tp=((y==c)&(p==c)).sum(); fp=((y!=c)&(p==c)).sum(); fn_=((y==c)&(p!=c)).sum()
    return 0 if tp==0 else 2*tp/(2*tp+fp+fn_)
y=tr.label
per={c:round(f1(y,pred,c),3) for c in labs}
macro=np.mean(list(per.values()))
yb=(y!='적절'); pb=(pred!='적절'); tp=(yb&pb).sum(); binf=2*tp/(2*tp+(~yb&pb).sum()+(yb&~pb).sum())
print('규칙만 train 성적', per, 'macro',round(macro,3),'binary',round(binf,3),'종합',round(.5*macro+.5*binf,3))
print(pd.crosstab(y,pred))
