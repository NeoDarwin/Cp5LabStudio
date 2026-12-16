from pathlib import Path
import json,re,html,subprocess,sys,os
root=Path(__file__).resolve().parent
os.chdir(root)
web=Path(os.environ.get('SITE','../Web'))
courses={};maths=[]
missions={a['id']:a for a in json.load(open('missions.json',encoding='utf-8'))}
for line in Path('cours.txt').read_text(encoding='utf-8').splitlines():
 if not line:continue
 if line.startswith('#') and not line.startswith('##'):
  id,title=line[1:].split('|'); blocks=[];courses.setdefault(id,[]).append(dict(title=title,blocks=blocks));continue
 if line[0]=='~':blocks.append(['image',line[1:]])
 elif line[0]=='@':
  if blocks[-1][0]!='table':blocks.append(['table',[]])
  blocks[-1][1].append(line[1:].split('|'))
 elif line[0] in '=*':
  if line[1:] not in maths:maths.append(line[1:])
  blocks.append([line[0],maths.index(line[1:])])
 elif line.startswith('##'):blocks.append(['h',line[2:]])
 elif line.startswith('!'):blocks.append(['!',line[1:]])
 else:blocks.append(['p',line])
def setup():
 md='\n\n'.join('$$'+a+'$$' for a in maths)
 s=subprocess.run(['pandoc','-f','markdown','-t','html','--mathml','--wrap=none'],input=md,text=True,capture_output=True,check=True,encoding='utf-8')
 if s.stderr:print(s.stderr)
 equations=re.findall(r'<math .*?</math>',s.stdout,re.S)
 equations=[re.sub(r'<mn>(\d+)</mn><mo>,</mo><mn>(\d+)</mn>',r'<mn>\1,\2</mn>',eq) for eq in equations]
 assert len(equations)==len(maths)
 (web/'src/lessons.js').write_text('const lessons='+json.dumps(courses,ensure_ascii=False)+';\nconst mathML='+json.dumps(equations,ensure_ascii=False)+';\n',encoding='utf-8')
 print(len(maths),'distinct formulas',len(equations),'MathML')
if __name__=='__main__':setup()
