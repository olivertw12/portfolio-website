"""Build direct-download resumes from the existing HTML source.

Run: python sketch-build/generate-resumes.py
Dependencies: reportlab, pypdf. Uses Arial when installed, with Helvetica fallback.
Content stays in drift-build/resume.source.html; no second copy is maintained here.
"""
from pathlib import Path
from html.parser import HTMLParser
from html import escape
import re
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import Paragraph, Spacer, KeepTogether, SimpleDocTemplate
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'resumes'
NAVY = colors.HexColor('#1a2547')
BODY = colors.HexColor('#34405c')
BLUE = colors.HexColor('#3f68a8')
RULE = colors.HexColor('#c4d3e8')
FONT, BOLD = 'Helvetica', 'Helvetica-Bold'
if Path('C:/Windows/Fonts/arial.ttf').exists():
    pdfmetrics.registerFont(TTFont('ResumeArial', 'C:/Windows/Fonts/arial.ttf'))
    pdfmetrics.registerFont(TTFont('ResumeArialBold', 'C:/Windows/Fonts/arialbd.ttf'))
    pdfmetrics.registerFontFamily('ResumeArial', normal='ResumeArial', bold='ResumeArialBold')
    FONT, BOLD = 'ResumeArial', 'ResumeArialBold'


class Node:
    def __init__(self, tag='', attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []
    def has(self, name):
        return name in self.attrs.get('class', '').split()
    def all(self, tag=None, cls=None):
        result = []
        for c in self.children:
            if isinstance(c, Node):
                if (tag is None or c.tag == tag) and (cls is None or c.has(cls)):
                    result.append(c)
                result.extend(c.all(tag, cls))
        return result
    def text(self):
        return re.sub(r'\s+', ' ', ''.join(c.text() if isinstance(c, Node) else c for c in self.children)).strip()


class Tree(HTMLParser):
    def __init__(self, mode, ats):
        super().__init__(); self.root = Node(); self.stack = [self.root]; self.mode = mode; self.ats = ats
    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs); self.stack[-1].children.append(n)
        if tag == 'br': n.children.append(' ')
        if tag not in ('area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'):
            self.stack.append(n)
    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, 0, -1):
            if self.stack[i].tag == tag:
                self.stack = self.stack[:i]; break
    def handle_data(self, data): self.stack[-1].children.append(data)
    def clean(self, n):
        hidden = ('data-only' if self.mode == 'design' else 'design-only',)
        hidden += ('ats-combined', 'resume-visual-heading', 'resume-visual-employer') if self.ats else ('ats-only', 'ats-role-heading')
        n.children = [c for c in n.children if not isinstance(c, Node) or (c.tag not in ('svg','i','script','style') and not any(c.has(h) for h in hidden))]
        for c in n.children:
            if isinstance(c, Node): self.clean(c)


def content(mode, ats=False):
    tree = Tree(mode, ats)
    tree.feed((ROOT / 'drift-build/resume.source.html').read_text(encoding='utf-8'))
    # Preserve dates for projects, whose ATS headings omit the visual date line.
    for section in tree.root.all('section'):
        for n in [c for c in section.children if isinstance(c, Node) and c.tag == 'div']:
            headings = n.all(cls='resume-visual-heading')
            if headings and headings[0].all('span'):
                n.attrs['date'] = headings[0].all('span')[0].text()
    tree.clean(tree.root)
    sheet = tree.root.all(cls='print-container')[0]
    header = sheet.all('header')[0]
    title = header.all('p')[0].text()
    name = header.all('h1')[0].text()
    aside = sheet.all('aside')[0]
    sections = aside.all('section')
    profile = sections[0].all('p')[0].text()
    skills = []
    for ul in sections[1].all('ul'):
        skills.append([li.text() for li in ul.all('li')])
    skills_labels = [p.text() for p in sections[1].all('p')]
    education = []
    for degree in sections[2].all('h4'):
        education.append(degree.text())
    body_sections = [s for s in sheet.all('section') if s not in sections]
    entries = []
    for section in body_sections:
        jobs = []
        for n in [c for c in section.children if isinstance(c, Node) and c.tag == 'div']:
            if not n.all('h4'): continue
            if ats:
                h = n.all(cls='ats-role-heading')[0]
                lines = [h4.text() for h4 in h.all('h4')] + [p.text() for p in h.all('p')]
                if lines[0].startswith('Company:'):
                    employer = lines[0].removeprefix('Company:').strip()
                    role = lines[1].removeprefix('Job Title:').strip()
                    date = lines[2]
                else:
                    role = lines[0].removeprefix('Project:').strip()
                    employer = lines[1].removeprefix('Organization:').strip()
                    date = n.attrs.get('date', '')
            else:
                role = n.all('h4')[0].text()
                employer = n.all(cls='resume-visual-employer')[0].text()
                date = n.attrs.get('date', '')
            jobs.append({'role': role, 'employer': employer, 'date': date, 'bullets': [li.text() for li in n.all('li')]})
        entries.append((section.all('h3')[0].text(), jobs))
    contact = [a.text() for a in header.all('a')]
    return dict(name=name, title=title, profile=profile, skills=list(zip(skills_labels, skills)), education=education, entries=entries, contact=contact)


def clean(text):
    return escape(text.replace('\u2013', '-').replace('\u2014', '-').replace('\u2011', '-'))


def style(name, size=9, leading=12, color=BODY, bold=False, **kw):
    return ParagraphStyle(name, fontName=BOLD if bold else FONT, fontSize=size, leading=leading, textColor=color, alignment=TA_LEFT, **kw)


def para(text, st): return Paragraph(clean(text), st)


def draw_flow(c, flow, x, y, width, bottom=30):
    for f in flow:
        w, h = f.wrap(width, 10000)
        if y-h < bottom: raise ValueError(f'Resume column exceeds page: {y-h:.1f}')
        f.drawOn(c, x, y-h); y -= h
    return y


def jobs_flow(data, ats=False):
    body = style('body', 10 if ats else 8.8, 13.2 if ats else 11.4, colors.black if ats else BODY)
    role = style('role', 10.4 if ats else 10, 13.4 if ats else 12.5, colors.black if ats else NAVY, True)
    meta = style('meta', 9.2 if ats else 8.1, 12 if ats else 10.5, colors.black if ats else BLUE)
    heading = style('section', 11 if ats else 10, 15 if ats else 15, colors.black if ats else NAVY, True)
    bullet = style('bullet', body.fontSize, body.leading, body.textColor, leftIndent=9, firstLineIndent=-8, spaceAfter=3 if ats else 2)
    flow = []
    for section, jobs in data['entries']:
        flow.extend([para(section.upper(), heading), Spacer(1, 5 if ats else 4)])
        for job in jobs:
            block = [para(job['role'], role), para(f"{job['employer']}  |  {job['date']}", meta), Spacer(1, 3)]
            block += [Paragraph('- ' + clean(b), bullet) for b in job['bullets']]
            block.append(Spacer(1, 8 if ats else 6))
            flow.append(KeepTogether(block) if ats else block)
    return flow if ats else [f for item in flow for f in (item if isinstance(item, list) else [item])]


def styled(mode, target):
    d = content(mode)
    c = canvas.Canvas(str(target), pagesize=(612,792))
    c.setTitle(f"Oliver T. Williams - {mode.title()} Resume")
    c.setAuthor('Oliver T. Williams')
    c.setFillColor(NAVY); c.setFont(BOLD, 24); c.drawString(34, 744, d['name'])
    c.setFillColor(BLUE); c.setFont(FONT, 11); c.drawString(34, 725, d['title'])
    c.setFillColor(BODY); c.setFont(FONT, 9)
    c.drawString(34, 704, 'Excelsior, MN  |  ' + d['contact'][0])
    c.drawString(34, 690, d['contact'][1] + '  |  ' + d['contact'][2])
    c.linkURL('mailto:' + d['contact'][1], (34, 688, 213, 702), relative=0, thickness=0)
    c.linkURL('https://olivertwilliams.com', (220, 688, 325, 702), relative=0, thickness=0)
    c.setStrokeColor(RULE); c.setLineWidth(1); c.line(34, 676, 578, 676)
    st = style('side', 9, 12.3)
    hd = style('side heading', 10, 15, NAVY, True)
    sm = style('side label', 8.4, 12, BLUE, True)
    side = [para('PROFILE', hd), Spacer(1,5), para(d['profile'],st), Spacer(1,17), para('SKILLS & TOOLS',hd),Spacer(1,5)]
    for name, skills in d['skills']:
        side += [para(name.upper(),sm),Spacer(1,3)] + [para(s,st) for s in skills] + [Spacer(1,11)]
    side += [para('EDUCATION',hd),Spacer(1,5)]
    for degree in d['education']:
        side += [para(degree,style('degree',9,12,NAVY,True)),para('Drake University',st),para('Des Moines, Iowa',st),para('May 2025 | GPA: 3.6',st),Spacer(1,12)]
    draw_flow(c, side, 34, 658, 132)
    draw_flow(c, jobs_flow(d), 188, 658, 390)
    c.save()


def ats(mode, target):
    d = content(mode, True)
    normal = style('normal',10,13.2,colors.black)
    head = style('heading',11,16,colors.black,True)
    doc = SimpleDocTemplate(str(target), pagesize=(612,792), leftMargin=45, rightMargin=45, topMargin=39,bottomMargin=40,
                            title=f"Oliver T. Williams - {mode.title()} Resume (ATS)", author='Oliver T. Williams')
    flow = [para(d['name'],style('name',20,25,colors.black,True)),para(d['title'],style('subtitle',11,16,colors.black)),
            para('Excelsior, Minnesota | '+d['contact'][0],normal),para(d['contact'][1]+' | '+d['contact'][2],normal),Spacer(1,12),
            para('PROFILE',head),para(d['profile'],normal),Spacer(1,8),para('SKILLS',head)]
    for label, skills in d['skills']: flow += [para(label+': '+', '.join(skills),normal)]
    flow += [Spacer(1,12)] + jobs_flow(d,True)
    flow += [para('EDUCATION',head)]
    for degree in d['education']:
        flow += [KeepTogether([para(degree,style('degree',10,14,colors.black,True)),para('Drake University, Des Moines, Iowa | May 2025 | GPA: 3.6',normal),Spacer(1,8)])]
    def footer(c, doc):
        c.saveState();c.setFont(FONT,8);c.setFillColor(colors.HexColor('#555555'))
        c.drawString(45,23, d['name']+' | '+mode.title()+' Resume')
        c.drawRightString(567,23,str(doc.page));c.restoreState()
    doc.build(flow,onFirstPage=footer,onLaterPages=footer)


def main():
    OUT.mkdir(parents=True,exist_ok=True)
    for mode in ('design','data'):
        for fmt in ('styled','ats'):
            target=OUT/f"oliver-williams-{mode}{'-ats' if fmt == 'ats' else ''}.pdf"
            (styled if fmt=='styled' else ats)(mode,target)
            reader=PdfReader(target)
            expected=1 if fmt=='styled' else 2
            if len(reader.pages)!=expected: raise ValueError(f'{target.name}: expected {expected} pages, found {len(reader.pages)}')
            text='\n'.join(p.extract_text() for p in reader.pages)
            for expected_text in ('Oliver T. Williams','Excelsior','Mercor','Handshake','Brushfactory','Drake University'):
                if expected_text not in text: raise ValueError(f'Missing {expected_text} in {target.name}')
            if fmt=='ats' and ('DataAnnotation' not in text or 'October 2026 - Present' not in text or 'April 2026 - July 2026' not in text):
                raise ValueError(f'ATS contract history incomplete: {target.name}')
            print(f'{target.name}: {len(reader.pages)} pages, {target.stat().st_size:,} bytes; text checks passed')

if __name__=='__main__': main()
