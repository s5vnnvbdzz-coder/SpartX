"""Scheduled public literature discovery. No athlete data or automatic rule edits."""
import datetime as dt
import json
import pathlib
import urllib.parse
import urllib.request

def query(today):
    since = today - dt.timedelta(days=90)
    return ('(resistance training OR strength training OR powerlifting) AND '
            '(hypertrophy OR periodization OR autoregulation OR recovery OR fatigue) AND '
            'FIRST_PDATE:[' + since.isoformat() + ' TO ' + today.isoformat() + ']')

def candidates(payload):
    seen = set()
    result = []
    for row in payload.get('resultList', {}).get('result', []):
        source, ident = row.get('source'), row.get('id')
        if not isinstance(source, str) or not isinstance(ident, str) or not row.get('title'):
            continue
        key = (source, ident)
        if key in seen:
            continue
        seen.add(key)
        result.append({k: row.get(k) for k in ('source', 'id', 'title', 'authorString', 'firstPublicationDate', 'pubType', 'doi', 'pmid', 'abstractText')} | {'status': 'unreviewed-candidate', 'automatic_rule_change': False})
    return result

def main():
    today = dt.datetime.now(dt.timezone.utc).date()
    params = urllib.parse.urlencode({'query': query(today), 'format': 'json', 'resultType': 'core', 'pageSize': 100, 'sort': 'FIRST_PDATE_D desc'})
    url = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?' + params
    req = urllib.request.Request(url, headers={'User-Agent':'SpartanX-CORE-research/1.0'})
    with urllib.request.urlopen(req, timeout=45) as response:
        payload = json.load(response)
    result = {'retrieved_at': today.isoformat(), 'source': 'Europe PMC', 'query': query(today), 'hit_count': payload.get('hitCount'), 'candidates': candidates(payload), 'scope': 'first page only; discovery, not evidence appraisal', 'automatic_rule_changes': False}
    path = pathlib.Path('core-research-intake.json')
    path.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding='utf-8')
    print(f'Collected {len(result["candidates"])} candidate records; review required.')

if __name__ == '__main__':
    main()
