import pandas as pd, re, os, sys
B=sys.argv[1]
tr=pd.read_json(f"{B}/koaltq_train/koaltq_train/records.jsonl",lines=True,dtype=False)
te=pd.read_json(f"{B}/koaltq_test_public/koaltq_test_public/records.jsonl",lines=True,dtype=False)
for n,d in [('train',tr),('test',te)]:
    print(n,d.shape, list(d.columns))
print(tr.label.value_counts()); print(tr.label.value_counts(normalize=True).round(3))
from urllib.parse import urlparse
for n,d in [('train',tr),('test',te)]:
    d['site']=d.page_url.map(lambda u: urlparse(u).netloc)
    d['alt_len']=d.alt_text.str.len()
    d['alt_empty']=d.alt_text.eq('')
    print('\n==',n)
    print('site\n',d.site.value_counts())
    print('in_link',d.in_link.mean().round(3),'empty alt',d.alt_empty.mean().round(3),'kogl',d.kogl_marker.mean().round(3))
    print('alt_len',d.alt_len.describe().round(1).to_dict())
    print('ctx_len',d.context_text.str.len().describe().round(1).to_dict())
    print('pages',d.page_url.nunique(),'images',d.image_url.nunique())
print('\nby label')
g=tr.groupby('label').agg(n=('record_id','size'),in_link=('in_link','mean'),empty=('alt_empty','mean'),alt_len_med=('alt_len','median'),kogl=('kogl_marker','mean')).round(2)
print(g.sort_values('n',ascending=False))
print(pd.crosstab(tr.site,tr.label))
tr.to_pickle(f"{B}/../tr.pkl"); te.to_pickle(f"{B}/../te.pkl")
