"""Owner content workbook <-> src/data/portfolio.json.

    python scripts/content-workbook.py            # content/portfolio.xlsx -> src/data/portfolio.json
    python scripts/content-workbook.py --export   # src/data/portfolio.json -> content/portfolio.xlsx (overwrites)

Needs Python with openpyxl. In list cells, put one item per line (Alt+Enter in
Excel). Links are "Label | https://..." and photos are "file.jpg | caption",
one per line. After importing, run `npm test` to check everything.
"""
from pathlib import Path
import json
import sys
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
WORKBOOK = ROOT / 'content/portfolio.xlsx'
JSON_FILE = ROOT / 'src/data/portfolio.json'
PHOTOS = ROOT / 'public/photos'

# (json key, column header, kind). kind: text | lines | links | photos | number | flag
EXPERIENCE = [
    ('title', 'Title', 'text'), ('organization', 'Organization', 'text'), ('role', 'Role', 'text'),
    ('start', 'Start', 'text'), ('end', 'End (blank = no end date shown)', 'text'), ('summary', 'Summary', 'text'),
    ('contributions', 'Points (one per line)', 'lines'), ('outcomes', 'Outcomes (one per line)', 'lines'),
    ('tools', 'Tools (one per line)', 'lines'), ('links', 'Links (Label | URL, one per line)', 'links'),
    ('placeholder', 'Placeholder? (yes/blank)', 'flag'),
]
SHEETS = {
    'Resources': ('resources', [
        ('label', 'Label', 'text'), ('url', 'URL', 'text'), ('dates', 'Dates', 'text'),
        ('description', 'Description', 'text'), ('points', 'Points (one per line)', 'lines'),
        ('placeholder', 'Placeholder? (yes/blank)', 'flag'),
    ]),
    'Internships': ('internships', EXPERIENCE),
    'Work Experience': ('workExperience', EXPERIENCE),
    'Milestones': ('milestones', [
        ('title', 'Title', 'text'), ('date', 'Date', 'text'), ('description', 'Description', 'text'),
        ('evidence.label', 'Evidence link text', 'text'), ('evidence.url', 'Evidence URL', 'text'),
        ('placeholder', 'Placeholder? (yes/blank)', 'flag'),
    ]),
    'Extracurriculars': ('extracurriculars', [
        ('title', 'Title', 'text'), ('role', 'Role', 'text'), ('dates', 'Dates', 'text'),
        ('description', 'Description', 'text'), ('achievements', 'Achievements (one per line)', 'lines'),
        ('links', 'Links (Label | URL, one per line)', 'links'),
        ('photos', 'Photos (file.jpg | caption, one per line; files go in public/photos)', 'photos'),
        ('placeholder', 'Placeholder? (yes/blank)', 'flag'),
    ]),
    'Subjects': ('subjects', [
        ('name', 'Subject', 'text'), ('topics', 'Topics (one per line)', 'lines'), ('evidence', 'Evidence', 'text'),
        ('stat.value', 'Stat value (optional)', 'number'), ('stat.scale', 'Stat scale', 'number'),
        ('stat.criteria', 'Stat criteria (required with a stat)', 'text'),
        ('placeholder', 'Placeholder? (yes/blank)', 'flag'),
    ]),
    'Books': ('books', [
        ('title', 'Title', 'text'), ('author', 'Author', 'text'), ('status', 'Status', 'text'),
        ('rating.value', 'Your rating (read books only)', 'number'), ('rating.scale', 'Rating scale', 'number'),
        ('recommendation', 'Recommendation', 'text'), ('notes', 'Notes', 'text'),
        ('placeholder', 'Placeholder? (yes/blank)', 'flag'),
    ]),
    'Goals': ('goals.items', [
        ('title', 'Goal', 'text'), ('period', 'Period', 'text'), ('status', 'Status', 'text'),
        ('description', 'Description', 'text'), ('placeholder', 'Placeholder? (yes/blank)', 'flag'),
    ]),
}
DROPDOWNS = {
    ('Books', 'status'): '"read,reading,planned"',
    ('Goals', 'period'): '"monthly,weekly"',
    ('Goals', 'status'): '"not-started,in-progress,done"',
}
HELP = [
    'How to update the website content',
    '',
    '1. Edit the sheets in this workbook. Each sheet is one window in the laboratory:',
    '   Resources = computer (links and projects) · Internships = left ball · Work Experience = middle ball',
    '   Subjects = right ball · Milestones = Pokedex devices · Extracurriculars = capsule machine',
    '   Books = bookshelves (read = left shelf; reading/planned = right shelf) · Goals = clipboards',
    '2. In list cells, put one item per line (Alt+Enter starts a new line inside a cell).',
    '   Links: Label | https://... · Photos: file name | caption (put the picture in public/photos/).',
    '3. Save, then run:  npm run content   (rebuilds src/data/portfolio.json)',
    '4. Run:  npm test   to check every entry, then  npm run dev  to look at it.',
    '',
    'Only facts you are happy to publish. Leave a cell blank rather than guessing.',
    'Rows with "yes" in the Placeholder column show a PLACEHOLDER badge on the site.',
]


def get(record, key):
    for part in key.split('.'):
        if not isinstance(record, dict) or part not in record:
            return None
        record = record[part]
    return record


def to_cell(value, kind):
    if value is None:
        return None
    if kind == 'lines':
        return '\n'.join(value) or None
    if kind == 'links':
        return '\n'.join(f"{l['label']} | {l['url']}" for l in value) or None
    if kind == 'photos':
        return '\n'.join(f"{p['file']} | {p['caption']}" for p in value) or None
    if kind == 'flag':
        return 'yes' if value else None
    return value


def from_cell(value, kind, where):
    if value is None or (isinstance(value, str) and not value.strip()):
        return None
    if kind == 'number':
        return float(value) if not float(value).is_integer() else int(value)
    text = str(value).strip()
    if kind == 'text':
        return text
    if kind == 'flag':
        return text.lower() in ('yes', 'y', 'true', '1', 'x')
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    if kind == 'lines':
        return lines
    pairs = []
    for line in lines:
        if '|' not in line:
            raise SystemExit(f'{where}: "{line}" needs the form "text | value"')
        a, b = (x.strip() for x in line.split('|', 1))
        pairs.append({'label': a, 'url': b} if kind == 'links' else {'file': a, 'caption': b})
    return pairs


def put(record, key, value):
    parts = key.split('.')
    for part in parts[:-1]:
        record = record.setdefault(part, {})
    record[parts[-1]] = value


def export():
    data = json.loads(JSON_FILE.read_text(encoding='utf-8'))
    wb = Workbook()
    help_ws = wb.active
    help_ws.title = 'How to use'
    for line in HELP:
        help_ws.append([line])
    help_ws['A1'].font = Font(bold=True, size=14)
    help_ws.column_dimensions['A'].width = 110
    settings = wb.create_sheet('Settings')
    settings.append(['Field', 'Value'])
    settings.append(['Your name', data['owner']['displayName']])
    settings.append(['Goals last updated', data['goals'].get('updatedAt', '')])
    style(settings, [30, 50])
    for sheet, (path, columns) in SHEETS.items():
        ws = wb.create_sheet(sheet)
        ws.append([c[1] for c in columns])
        for record in get(data, path) or []:
            ws.append([to_cell(get(record, key), kind) for key, _, kind in columns])
        long = ('summary', 'description', 'evidence', 'recommendation', 'notes')
        style(ws, [12 if kind in ('flag', 'number') else 50 if kind != 'text' or key in long else 24 for key, _, kind in columns])
        for (s, key), options in DROPDOWNS.items():
            if s == sheet:
                col = [c[0] for c in columns].index(key) + 1
                letter = ws.cell(row=1, column=col).column_letter
                dv = DataValidation(type='list', formula1=options, allow_blank=True)
                ws.add_data_validation(dv)
                dv.add(f'{letter}2:{letter}500')
    WORKBOOK.parent.mkdir(exist_ok=True)
    wb.save(WORKBOOK)
    print('Wrote', WORKBOOK.relative_to(ROOT))


def style(ws, widths):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[ws.cell(row=1, column=i).column_letter].width = w
    for cell in ws[1]:
        cell.font = Font(bold=True, color='FFFFFF')
        cell.fill = PatternFill('solid', fgColor='C03028')
    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(wrap_text=True, vertical='top')
    ws.freeze_panes = 'A2'


def import_workbook():
    wb = load_workbook(WORKBOOK)
    settings = {r[0]: r[1] for r in wb['Settings'].iter_rows(min_row=2, values_only=True) if r[0]}
    data = {
        'owner': {'displayName': str(settings.get('Your name') or '').strip()},
        'goals': {'updatedAt': str(settings.get('Goals last updated') or 'Not yet updated').strip()},
    }
    for sheet, (path, columns) in SHEETS.items():
        ws = wb[sheet]
        records = []
        for n, row in enumerate(ws.iter_rows(min_row=2, values_only=True), 2):
            if all(v is None or (isinstance(v, str) and not v.strip()) for v in row):
                continue
            record = {}
            for (key, header, kind), value in zip(columns, row):
                v = from_cell(value, kind, f'{sheet} row {n}, column "{header}"')
                if v is not None and v is not False:
                    put(record, key, v)
            for photo in record.get('photos', []):
                if not (PHOTOS / photo['file']).is_file():
                    print(f'warning: {sheet} row {n}: public/photos/{photo["file"]} not found')
            records.append(record)
        if path == 'goals.items':
            data['goals']['items'] = records
            if records and all(r.get('placeholder') for r in records):
                data['goals']['placeholder'] = True
        else:
            data[path] = records
    ordered = {k: data[k] for k in ('owner', 'resources', 'milestones', 'goals', 'books', 'extracurriculars', 'internships', 'workExperience', 'subjects')}
    ordered['goals'] = {k: data['goals'][k] for k in ('updatedAt', 'placeholder', 'items') if k in data['goals']}
    JSON_FILE.write_text(json.dumps(ordered, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print('Wrote', JSON_FILE.relative_to(ROOT), '- now run: npm test')


if __name__ == '__main__':
    export() if '--export' in sys.argv else import_workbook()
