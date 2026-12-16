"""Exporte les maquettes Blender en glTF binaire (.glb) pour la visionneuse three.js du Web.

Usage : python outils/gltf.py [id ...]   (module pip « bpy » requis, comme Blender/studio.py)
Pour chaque Blender/<id>.blend : Web/models/<id>.glb et Web/models/<id>.glb.js (même contenu en base64,
chargé par <script> car la politique de sécurité interdit fetch).
"""
import base64, sys
from pathlib import Path
import bpy as b
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'Web' / 'models'

def export(mid):
    """Sélectionne les maillages de la maquette (pas le grand fond de rendu) et écrit .glb + .glb.js."""
    b.ops.object.select_all(action='DESELECT')
    for ob in b.context.scene.objects:
        if ob.type == 'MESH' and max(ob.dimensions) < 50:
            ob.select_set(True)
    glb = OUT / (mid + '.glb')
    b.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', use_selection=True, export_apply=False,
                            export_yup=True, export_normals=False, export_texcoords=False, export_cameras=False, export_lights=False, export_animations=False)
    data = base64.b64encode(glb.read_bytes()).decode()
    (OUT / (mid + '.glb.js')).write_text('(window.modelGlb=window.modelGlb||{})[' + repr(mid).replace("'", '"') + ']="' + data + '";\n', encoding='utf-8')
    return glb.stat().st_size

if __name__ == '__main__':
    ids = sys.argv[1:] or [p.stem for p in sorted((ROOT / 'Blender').glob('*.blend'))]
    for mid in ids:
        b.ops.wm.open_mainfile(filepath=str(ROOT / 'Blender' / (mid + '.blend')))
        print(mid, export(mid), 'octets')
