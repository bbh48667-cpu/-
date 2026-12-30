"""Build a portable HTML and a reusable material kit with the Python standard library."""
import argparse
import base64
import json
import re
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("out", type=Path, nargs="?",default=root / "dist")
out=parser.parse_args().out.resolve()
out.mkdir(exist_ok=True,parents=True)

def read(name):
    return (root/name).read_text(encoding="utf-8")

def uri(filename, mime):
    return "data:"+mime+";base64,"+base64.b64encode((root/filename).read_bytes()).decode("ascii")

art={img.stem:uri(img,"image/webp") for img in sorted((root/"assets/art").glob("*.webp"))}
audio={}
for script in sorted((root/"assets/audio").glob("*.js")):
    audio[script.stem]=read(script).split(' = "')[-1].split('"')[0]
assert len(audio)==8 and len(art)==12
css=read("style.css").replace("assets/fonts/tingyu.woff2",uri("assets/fonts/tingyu.woff2","font/woff2"))
html=read("index.html").replace("assets/mark.svg",uri("assets/mark.svg","image/svg+xml"))
html=re.sub(r' *<link rel="preload"[^>]+>\s*', '\n  ', html)
html=html.replace('<link rel="stylesheet" href="style.css">',"<style>\n"+css+"\n</style>")
html=html.replace('src="assets/art/lake.webp"','src="'+art["lake"]+'"')
modules=re.findall(r'<script defer src="([a-z.]+)"></script>',html)
html=re.sub(r' *<script defer src="[a-z.]+"></script>\s*', '\n',html)
data="window.TINGYU_IMAGES="+json.dumps(art)+";\nwindow.TINGYU_AUDIO="+json.dumps(audio)+";\n"
source=data+"\n".join(read(module) for module in modules)
license_text=read("assets/fonts/OFL.txt")
html=html.replace("</body>","<!--\n"+license_text+"\n-->\n<script>\n"+source+"\n</script>\n</body>")
assert len(modules)==5 and '<script defer' not in html
(out/"Tingyu.html").write_text(html,encoding="utf-8")
with zipfile.ZipFile(out/"Tingyu-materials.zip","w",zipfile.ZIP_DEFLATED) as package:
    for item in sorted((root/"assets").rglob("*")):
        if item.is_file() and item.suffix!=".js":
            package.write(item, item.relative_to(root).as_posix())
    for key,b64 in audio.items():
        package.writestr("assets/audio/"+key+".mp3",base64.b64decode(b64,validate=True))
    for name in ["scenes.js", "icons.js", "docs/brief.md", "docs/rubric.md", "docs/materials.md"]:
        package.write(root/name,name)
print("Created Tingyu.html and Tingyu-materials.zip")
