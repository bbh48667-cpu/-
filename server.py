"""Local DeepSeek streaming adapter for FormaFlow."""
import json, os, re, sys, webbrowser
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError

os.chdir(Path(__file__).parent)
MODEL = 'deepseek-flash'
PROMPT = """作为专业平面设计师，只输出json，禁止markdown。以用户需求为准。格式示例：
{"name":"作品名称","summary":"用简短中文说明操作","ops":[{"board":0,"id":"bg","type":"rect","color":"#ffefdc","x":0,"y":0,"w":1000,"h":1000},{"board":0,"id":"title","type":"text","text":"春山\\n有信","font":"serif","size":152,"color":"#143b27","x":65,"y":180,"w":410,"h":440}]}
board是从0开始的画板序号。每个画板独立构图。同一语义图层跨画板用相同英文id，单画板内唯一。横纵坐标和宽高均分别归一到0-1000，不是像素，x y 是左上角。angle单位度。color只允许#六位十六进制。
创建模式按从下到上绘制，每画板4-9个元素。首层id bg全幅rect。鲜明主次对比、细致的视觉层次，主标题醒目。产品不要遮挡文字，方形和横版左文右图，竖版上文下图。支持的type：
text 文字。id用 title主标题、tag副标题、brand品牌、price价格等。font只用serif、sans、display(英文粗标题)，size是画布宽度千分比，align为left或center。可用换行。不要编造价格、品牌和日期。价格独立文字。
rect矩形，radius圆角；ellipse椭圆。
image 产品图，asset只能用tea(山隐茶叶)、coffee(NOMA青柠冷萃)、perfume(ÉCLAT香水)、upload(仅提供上传图时可用)。用户上传时必须使用upload，其他情况产品与示例不匹配时不要用图片。图片id product。
path 矢量图，paths为1-8个SVG d字符串数组，局部坐标0到48，第一条闭合路径填充color，其他路径只描边，stroke是描边颜色，weight为0到4的描边宽度，outline为true时所有路径只描边。只用大写MLQCZ等合法指令。无合适图片时画出有辨识度的原创主体矢量，禁止占位框。图标或插画需求优先用path，多个图标独立图层，保持几何比例。
编辑模式只输出发生改变的操作，每项只需board、id及变动字段，绝对值。保持其余图层不变。新增需完整字段，删除用remove:true。锁定层不可修改。指代“它”指当前选中层。按作用范围在每张允许的画板分别执行。文本仅改text，除非用户要求不要改字号、位置、颜色。"""

def key():
    token = os.getenv('DEEPSEEK_API_KEY','').strip()
    if not token:
        try:
            path = Path('.key-path').read_text(encoding='utf-8-sig').strip()
            token = Path(path).read_text(encoding='utf-8-sig').strip()
        except (OSError, UnicodeError):
            return ''
    return token if re.fullmatch('sk-[A-Za-z0-9_-]{20,}',token) else ''

def generate(data):
    body = dict(model=MODEL, thinking={'type':'disabled'}, stream=True,
                response_format={'type':'json_object'}, max_tokens=7000,
                messages=[dict(role='system',content=PROMPT),dict(role='user',content=json.dumps(data,ensure_ascii=False))])
    req = Request('https://api.deepseek.com/chat/completions',json.dumps(body).encode(),
                  {'Authorization':'Bearer '+key(),'Content-Type':'application/json'})
    parts = []
    with urlopen(req,timeout=75) as response:
        for line in response:
            if not line.startswith(b'data: '): continue
            if line.strip()==b'data: [DONE]': break
            choices = json.loads(line[6:]).get('choices',[])
            if not choices: continue
            part = choices[0]['delta'].get('content') or ''
            if part:
                parts.append(part)
                yield {'chars':len(part)}
    result = json.loads(''.join(parts))
    if not isinstance(result.get('ops'),list): raise ValueError()
    yield {'result':result}

class Handler(SimpleHTTPRequestHandler):
    def allowed(self):
        return self.path in ('/','/index.html','/app.js','/render.js','/style.css','/mark.svg','/tea.png',
                             '/coffee.png','/perfume.png','/light.png','/vendor/anton.woff2',
                             '/vendor/inter.woff2','/vendor/icons.js','/vendor/zip.js')

    def do_HEAD(self):
        if self.allowed(): super().do_HEAD()
        else: self.send_error(404)

    def do_GET(self):
        if self.path=='/status':
            self.send_response(200)
            self.send_header('Content-Type','application/json')
            self.end_headers()
            return self.wfile.write(json.dumps(dict(ready=bool(key()),model=MODEL)).encode())
        if self.allowed(): super().do_GET()
        else: self.send_error(404)

    def do_POST(self):
        host=self.headers.get('Host')
        if self.path!='/design' or host not in [f'{h}:{self.server.server_port}' for h in ('127.0.0.1','localhost')] or self.headers.get('Origin')!='http://'+host:
            return self.send_error(403)
        if not key(): return self.send_error(401)
        try:
            n=int(self.headers.get('Content-Length',0))
            if not 0<n<=180000: raise ValueError()
            data=json.loads(self.rfile.read(n))
        except ValueError: return self.send_error(400)
        self.send_response(200)
        self.send_header('Content-Type','application/x-ndjson')
        self.end_headers()
        def emit(obj):
            self.wfile.write(json.dumps(obj).encode()+b'\n')
            self.wfile.flush()
        try:
            for event in generate(data): emit(event)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError): pass
        except HTTPError as e: emit({'error':{401:'密钥无效',402:'账户余额不足',429:'请求过于频繁'}.get(e.code,'服务返回错误 '+str(e.code))})
        except ValueError: emit({'error':'返回的设计数据不完整，请简化需求后重试'})
        except Exception: emit({'error':'无法连接 DeepSeek，请检查网络并重试'})

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',5192),Handler)
    url='http://127.0.0.1:5192/'
    print(url,flush=True)
    if '--open' in sys.argv: webbrowser.open(url)
    server.serve_forever()
