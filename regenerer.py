from pathlib import Path
import json
from questions import groups,bank,legacy
p=Path(__file__).resolve().parent/'Web/src/bank.js'
p.write_text('const domains='+json.dumps(groups,ensure_ascii=False)+';\nconst legacy='+json.dumps(legacy)+';\nconst pool='+json.dumps(bank,ensure_ascii=False)+';\n',encoding='utf-8')
