from pathlib import Path
import json
from questions import groups,bank
p=Path(__file__).resolve().parent/'Web/src/bank.js'
p.write_text('const domains='+json.dumps(groups,ensure_ascii=False)+';\nconst pool='+json.dumps(bank,ensure_ascii=False)+';\n',encoding='utf-8')
