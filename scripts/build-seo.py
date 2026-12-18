"""Rebuild static language pages. Run: python scripts/build-seo.py
Development only: Python 3 + lxml (python -m pip install lxml), Node.js.
The production server serves the generated files without Python.
"""
from pathlib import Path
import copy
import json
import subprocess
from lxml import html, etree

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
ORIGIN = "https://ps.shumdev.ru"
LOCALES = {"en": "/", "ru": "/ru/", "th": "/th/"}
IMAGE = ORIGIN + "/site/img/hero/portrait.webp"
# Evaluate only the existing translation dictionaries, not the browser application.
extract = r"""
const fs = require('node:fs'), vm = require('node:vm');
const source = fs.readFileSync('site/js/languages.js', 'utf8');
const book = fs.readFileSync('site/js/booking/i18n.js', 'utf8');
const messages = vm.runInNewContext(source.slice(source.indexOf('const messages ='), source.indexOf('const supported =')) + '\nmessages');
const booking = vm.runInNewContext(book.slice(book.indexOf('const dict ='), book.indexOf('export const lang')) + '\ndict');
console.log(JSON.stringify({messages, booking}));
"""
data = json.loads(subprocess.check_output(["node", "-e", extract], cwd=ROOT, encoding="utf-8"))
source = html.document_fromstring((PUBLIC / "index.html").read_text(encoding="utf-8"))
for element in source.xpath("//*[@data-seo]"):
    element.getparent().remove(element)

def append(head, tag, **attrs):
    node = etree.SubElement(head, tag, {"data-seo": "", **attrs})
    node.tail = "\n    "
    return node

def replace_content(el, value):
    for child in list(el):
        el.remove(child)
    el.text = value

def translate(doc, locale, index):
    m = {key: value[index] for key, value in data["messages"].items()}
    b = data["booking"][locale]
    for el in list(doc.iter()):
        if not isinstance(el.tag, str):
            continue
        if "data-i18n" in el.attrib:
            replace_content(el, m[el.attrib["data-i18n"]])
        if "data-i18n-direct" in el.attrib:
            value = m[el.attrib["data-i18n-direct"]]
            # Match the existing browser translator: replace direct nonempty text nodes.
            slots = [(el, "text")] + [(child, "tail") for child in el]
            filled = [(node, attr) for node, attr in slots if (getattr(node, attr) or "").strip()]
            if filled:
                setattr(filled[0][0], filled[0][1], value)
                for node, attr in filled[1:]:
                    setattr(node, attr, None)
        if "data-i18n-lines" in el.attrib:
            lines = m[el.attrib["data-i18n-lines"]].split("\n")
            replace_content(el, lines[0])
            for line in lines[1:]:
                etree.SubElement(el, "br").tail = line
        for attr in ("aria-label", "aria-roledescription", "title", "alt"):
            marker = "data-i18n-" + attr
            if marker in el.attrib:
                el.set(attr, m[el.attrib[marker]])
        if "data-booking-t" in el.attrib:
            replace_content(el, b[el.attrib["data-booking-t"]])
        if "data-booking-aria" in el.attrib:
            el.set("aria-label", b[el.attrib["data-booking-aria"]])
        if "data-language" in el.attrib:
            if el.attrib["data-language"] == locale:
                el.set("aria-current", "page")
            else:
                el.attrib.pop("aria-current", None)
    return m

for index, (locale, route) in enumerate(LOCALES.items()):
    doc = copy.deepcopy(source)
    doc.set("lang", locale)
    m = translate(doc, locale, index)
    head = doc.find("head")
    head.find("title").text = m["pagetitle"]
    head.xpath("./meta[@name='description']")[0].set("content", m["meta"])
    url = ORIGIN + route
    append(head, "link", rel="canonical", href=url)
    for code, path in {**LOCALES, "x-default": "/"}.items():
        append(head, "link", rel="alternate", hreflang=code, href=ORIGIN + path)
    append(head, "meta", name="robots", content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1")
    append(head, "meta", name="author", content=m["name"])
    og = {"type":"profile","title":m["pagetitle"], "description":m["meta"], "url":url,
          "site_name":"ShumDev", "locale":{"en":"en_US","ru":"ru_RU","th":"th_TH"}[locale],
          "image":IMAGE, "image:width":"1057", "image:height":"928", "image:alt":m["name"], "image:type":"image/webp"}
    for key, value in og.items():
        append(head, "meta", property="og:"+key, content=value)
    for code in LOCALES:
        if code != locale:
            append(head, "meta", property="og:locale:alternate", content={"en":"en_US","ru":"ru_RU","th":"th_TH"}[code])
    for key,value in {"card":"summary_large_image","title":m["pagetitle"],"description":m["meta"],"image":IMAGE,"image:alt":m["name"]}.items():
        append(head, "meta", name="twitter:"+key, content=value)
    schema = {"@context":"https://schema.org","@graph":[
        {"@type":"ProfilePage","@id":url+"#profile-page","url":url,"name":m["pagetitle"],"description":m["meta"],
         "inLanguage":locale,"mainEntity":{"@id":ORIGIN+"/#person"},"isPartOf":{"@id":ORIGIN+"/#website"}},
        {"@type":"Person","@id":ORIGIN+"/#person","name":"Pavel Shumilov",
         "alternateName":["Павел Шумилов","พาเวล ชูมิลอฟ"],"url":ORIGIN+"/","image":IMAGE,
         "jobTitle":m["role"],"description":m["bio1"],"worksFor":{"@id":"https://shumdev.ru/#organization"},
         "alumniOf":{"@type":"CollegeOrUniversity","name":"Siberian Federal University"},
         "knowsAbout":["Web development","Frontend development","Backend development","HTML5","CSS3","JavaScript","Node.js","Express.js","REST API","Prisma ORM","PostgreSQL","SQLite","Linux","Nginx","PWA"],
         "sameAs":["https://github.com/PabloAlligator","https://t.me/WinnerInYourselfWar"]},
        {"@type":"Organization","@id":"https://shumdev.ru/#organization","name":"ShumDev","url":"https://shumdev.ru/","founder":{"@id":ORIGIN+"/#person"}},
        {"@type":"WebSite","@id":ORIGIN+"/#website","url":ORIGIN+"/","name":"Pavel Shumilov | ShumDev","inLanguage":list(LOCALES),"publisher":{"@id":ORIGIN+"/#person"}}
    ]}
    append(head, "script", type="application/ld+json").text = json.dumps(schema, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    target = PUBLIC / route.strip("/") / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html.tostring(doc, encoding="unicode", doctype="<!doctype html>", method="html")+"\n", encoding="utf-8")
    print("Generated", target.relative_to(ROOT))

# Keep sitemap synchronized with the generated URL set.
ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
urlset = etree.Element("{"+ns+"}urlset", nsmap={None:ns})
for route in LOCALES.values():
    etree.SubElement(etree.SubElement(urlset,"{"+ns+"}url"),"{"+ns+"}loc").text = ORIGIN+route
(PUBLIC/"sitemap.xml").write_bytes(etree.tostring(urlset, encoding="UTF-8", xml_declaration=True, pretty_print=True))
