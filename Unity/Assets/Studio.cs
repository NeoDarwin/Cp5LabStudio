using UnityEngine;
using System;
using System.IO;
using System.Collections.Generic;

namespace CP5LabStudio {
 public class Studio : MonoBehaviour {
  [Serializable] public class Catalog { public Mission[] missions; }
  [Serializable] public class Mission {
   public string id,name,topic,job,role,course,deliver;
   public string[] names,details,groups;
  }
  Mission[] missions;
  Camera cam;
  GameObject model;
  Renderer[] parts;
  Dictionary<string,Texture2D> posters = new Dictionary<string,Texture2D>();
  Vector3 center;
  int index=-1, spot, page;
  float yaw=20, tilt=27, zoom=1, value;
  bool isolate;
  string message="";
  Vector2 scroll;
  GUIStyle title, text, small, btn;
  const float W=1440,H=900;
  void Start(){
   missions=JsonUtility.FromJson<Catalog>(Resources.Load<TextAsset>("catalog").text).missions;
   cam=new GameObject("Caméra").AddComponent<Camera>();
   cam.clearFlags=CameraClearFlags.SolidColor;
   cam.backgroundColor=new Color(.065f,.13f,.23f);
   cam.orthographic=true;
   RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;
   RenderSettings.ambientLight=new Color(.65f,.7f,.8f);
   LightAt(42,-30,1.15f);LightAt(28,154,.65f);
   foreach(var m in missions) posters[m.id]=Resources.Load<Texture2D>("tile_"+m.id);
#if UNITY_WEBGL && !UNITY_EDITOR
   // Jumeau numérique dans le navigateur : unity/index.html#<id> ouvre directement la maquette
   // (le serveur refuse les paramètres d'URL, d'où le fragment).
   var url=Application.absoluteURL;int q=url.IndexOf('#');
   if(q>=0){string id=url.Substring(q+1);int i=Array.FindIndex(missions,m=>m.id==id);if(i>=0)LoadMission(i);}
#endif
  }
  void LightAt(float pitch,float pan,float power){
   var light=new GameObject("Éclairage").AddComponent<Light>();
   light.type=LightType.Directional;light.intensity=power;
   light.transform.rotation=Quaternion.Euler(pitch,pan,0);
  }
  void Home(){
   if(model!=null)Destroy(model);
   index=-1;message="";cam.rect=new Rect(0,0,1,1);
  }
  void LoadMission(int i){
   Home();index=i;spot=0;page=0;isolate=false;scroll=Vector2.zero;
   model=Instantiate(Resources.Load<GameObject>(missions[i].id));
   parts=model.GetComponentsInChildren<Renderer>();
   var bounds=parts[0].bounds;
   foreach(var part in parts)bounds.Encapsulate(part.bounds);
   center=bounds.center;
   zoom=1;yaw=20;tilt=27;
   // Valeur de départ du curseur selon la mission (identifiant, pas position dans le catalogue).
   var start=new Dictionary<string,float>{{"rc",10},{"filter",112},{"wifi",60},{"tdr",104},{"eib",188},{"parking",3},{"rs485",104},{"lora",7},{"coldroom",10},{"energy",3},{"fiber",10},{"cooling",60},{"modulation",4},{"antenna",90},{"conveyor",83},{"pid",2},{"spectrum",1000},{"current",85}};
   value=start.TryGetValue(missions[i].id,out var v0)?v0:0;
   cam.rect=new Rect(0,0,.62f,1);
   View();
  }
  void View(){
   float aspect=.62f*Screen.width/Screen.height;
   cam.orthographicSize=Mathf.Max(3.55f,4.7f/aspect)/zoom;
   var rot=Quaternion.Euler(tilt,yaw,0);
   cam.transform.SetPositionAndRotation(center-rot*Vector3.forward*18,rot);
   foreach(var r in parts) r.enabled=!isolate||r.name.StartsWith(missions[index].groups[spot],StringComparison.Ordinal);
  }
  void OpenLab(string section="tp"){
#if UNITY_WEBGL && !UNITY_EDITOR
   Application.OpenURL("../index.html#"+section+"/"+missions[index].id);return;
#endif
   string file=Path.GetFullPath(Path.Combine(Application.dataPath,"..","Web","index.html"));
   if(!File.Exists(file))file=Path.GetFullPath(Path.Combine(Application.dataPath,"..","..","Web","index.html"));
   if(File.Exists(file))Application.OpenURL(new Uri(file).AbsoluteUri+"#"+section+"/"+missions[index].id);
   else message="Dossier Web absent. Placez-le à côté du lecteur.";
  }
  void Styles(){
   title=new GUIStyle(GUI.skin.label){fontSize=30,fontStyle=FontStyle.Bold,wordWrap=true};
   text=new GUIStyle(GUI.skin.label){fontSize=21,wordWrap=true};
   small=new GUIStyle(text){fontSize=18};
   btn=new GUIStyle(GUI.skin.button){fontSize=19,wordWrap=true,padding=new RectOffset(8,8,7,7)};
   title.normal.textColor=text.normal.textColor=Color.white;small.normal.textColor=new Color(.29f,.92f,.81f);
  }
  void OnGUI(){
   if(missions==null)return;
   if(title==null)Styles();
   GUI.matrix=Matrix4x4.Scale(new Vector3(Screen.width/W,Screen.height/H,1));
   if(index<0){
    GUI.Label(new Rect(68,25,1290,55),"CP5LabStudio    /    Missions professionnelles",title);
    GUI.Label(new Rect(70,80,900,40),"BTS CIEL IR     •     Sciences physiques et réseaux",small);
    for(int i=0;i<missions.Length;i++){
     Mission a=missions[i];float x=66+(i%3)*442, y=130+(i/3)*370;
     GUI.Box(new Rect(x,y,420,345),"");
     if(posters[a.id])GUI.DrawTexture(new Rect(x+10,y+10,400,228),posters[a.id],ScaleMode.ScaleToFit);
     GUI.Label(new Rect(x+19,y+246,392,42),a.name,text);
     GUI.Label(new Rect(x+19,y+288,392,42),a.topic,small);
     if(GUI.Button(new Rect(x,y,420,345),GUIContent.none,GUIStyle.none)){LoadMission(i);return;}
    }
    return;
   }
   Mission m=missions[index];
   var e=Event.current;
   if(e.mousePosition.x<890&&e.mousePosition.y>90&&e.mousePosition.y<805){
    if(e.type==EventType.MouseDrag){yaw+=e.delta.x*.37f;tilt=Mathf.Clamp(tilt-e.delta.y*.3f,4,82);e.Use();}
    else if(e.type==EventType.ScrollWheel){zoom=Mathf.Clamp(zoom-e.delta.y*.065f,.75f,2.4f);e.Use();}
   }
   if(e.type==EventType.KeyDown&&e.keyCode==KeyCode.Escape){Home();return;}
   if(GUI.Button(new Rect(27,24,160,52),"Missions",btn)){Home();return;}
   GUI.Label(new Rect(211,31,650,55),m.name,title);
   if(GUI.Button(new Rect(25,820,175,48),isolate?"Vue complète":"Isoler la pièce",btn))isolate=!isolate;
   if(GUI.Button(new Rect(215,820,155,48),"Recentrer",btn)){zoom=1;yaw=20;tilt=27;}
   GUI.Label(new Rect(398,832,450,42),"Glisser pour tourner   /   Molette pour zoomer",small);
   GUI.Box(new Rect(895,0,545,H),"");
   GUILayout.BeginArea(new Rect(922,25,490,850));
   GUILayout.Label(m.role,small);GUILayout.Label(m.topic,title);
   GUILayout.Space(10);
   int next=GUILayout.Toolbar(page,new[]{"Mission","Cours","TP"},btn,GUILayout.Height(52));
   if(next!=page){page=next;scroll=Vector2.zero;}
   GUILayout.Space(10);scroll=GUILayout.BeginScrollView(scroll);
   if(page==0){
    GUILayout.Label(m.job,text);GUILayout.Space(15);
    for(int j=0;j<3;j++){
     if(GUILayout.Button(m.names[j],btn,GUILayout.Height(52)))spot=j;
     if(spot==j)GUILayout.Label(m.details[j],small);
    }
   }else if(page==1){
    if(GUILayout.Button("Ouvrir le cours complet et ses équations",btn,GUILayout.Height(60)))OpenLab("cours");
    GUILayout.Label("Synthèse de la mission",small);
    GUILayout.Label(m.course,text);
   }
   else {Experiment();GUILayout.Space(12);GUILayout.Label(m.deliver,text);}
   GUILayout.EndScrollView();
   GUILayout.Label(message,small);
   if(GUILayout.Button("Ouvrir le TP complet dans le navigateur",btn,GUILayout.Height(56)))OpenLab();
   GUILayout.EndArea();View();
  }
  float Slider(string label,float lo,float hi){
   GUILayout.Label(label,small);float x=GUILayout.HorizontalSlider(value,lo,hi);GUILayout.Space(12);
   return Mathf.Round(x);
  }
  void Experiment(){
   GUILayout.Label("Manipulation rapide",small);
   switch(missions[index].id){
    case "rc":
     value=Slider("Résistance (kΩ) · C = 100 nF",1,100);
     double tau=value*.1;
     GUILayout.Label($"R = {value} kΩ\nτ = {tau:F2} ms\nTemps à 95 % = {-Math.Log(.05)*tau:F2} ms\nCoupure = {1000/(2*Math.PI*tau):F2} Hz",text);break;
    case "filter":
     value=Slider("Coefficient a en millièmes · b = 1 − a",1,400);
     double a=value/1000.0,b=1-a,g=a/Math.Sqrt(1+b*b-2*b*Math.Cos(.4*Math.PI));
     GUILayout.Label($"a = {a:F3} · b = {b:F3}\nGain à 2 kHz = {g:F5}\nÉchantillonnage à 10 kHz",text);break;
    case "wifi":
     value=Slider("Distance à la borne (m) · 2,4 GHz",1,150);
     double power=4-20*Math.Log10(4*Math.PI*value/.125);
     GUILayout.Label($"{value} m\nRéception = {power:F2} dBm\nMarge = {power+74:F2} dB",text);break;
    case "tdr":
     value=Slider("Temps aller-retour (ns) · PVF = 0,64",1,320);
     GUILayout.Label($"Δt = {value} ns\nDistance = {value*.096:F3} m",text);break;
    case "eib":
     value=Slider("Octet décimal · 9 600 bit/s",0,255);
     int oct=(int)value,parity=0;string bits="";
     for(int j=0;j<8;j++){int bit=(oct>>j)&1;bits+=bit;parity^=bit;}
     GUILayout.Label($"{oct} · 0x{oct:X2}\nOrdre transmis = {bits}\nParité = {parity} · b5 = {bits[5]}",text);break;
    case "parking":
     value=Mathf.Round(Slider("Nombre de spires · boucle 4,3 m × 1,5 m · C = 100 nF",1,6));
     double inductance=11.6*(value*value+value),f0=1/(2*Math.PI*Math.Sqrt(inductance*1e-6*100e-9));
     GUILayout.Label($"N = {value}\nL = {inductance:F1} µH ({(inductance>=80&&inductance<=300?"dans":"hors de")} la plage 80–300 µH)\nf0 = {f0/1000:F2} kHz\nMoto (L −0,2 %) : Δf = {f0*(1/Math.Sqrt(.998)-1):F1} Hz",text);break;
    case "rs485":
     value=Slider("Durée d’un bit mesurée (µs) · bus à 9 600 bit/s",80,130);
     double rate=1e6/value,err=(rate-9600)/96.0;
     GUILayout.Label($"Tb = {value:F1} µs\nDébit = {rate:F0} bit/s\nÉcart = {err:F2} % ({(Math.Abs(err)<=5?"dans":"hors de")} la tolérance ± 5 %)",text);break;
    case "lora":
     value=Mathf.Round(Slider("Facteur d’étalement SF · BW = 125 kHz · trame de 25 octets",7,12));
     int sf=(int)value,de=sf>=11?1:0;double ts=Math.Pow(2,sf)/125000,rb=sf*125000/Math.Pow(2,sf)*.8;
     double sym=8+Math.Max(Math.Ceiling((8*25-4*sf+28+16)/(4.0*(sf-2*de)))*5,0),toa=(12.25+sym)*ts;
     double[] sens={-123,-126,-129,-132,-134.5,-137};
     GUILayout.Label($"SF{sf}\nTs = {ts*1000:F3} ms · débit = {rb:F0} bit/s\nTemps d’émission = {toa*1000:F1} ms · intervalle 1 % = {toa*100:F1} s\nSensibilité = {sens[sf-7]:F1} dBm",text);break;
    case "coldroom":
     value=Mathf.Round(Slider("Nombre de bits du CAN · 5 V · shunt 250 Ω · −50…+50 °C",8,16));
     double quantum=5/Math.Pow(2,value),loopI=4+16*54/100.0,code=Math.Floor(loopI*.25/quantum),reso=quantum/.04;
     GUILayout.Label($"{value} bits · q = {quantum*1000:F3} mV\nÀ 4 °C : I = {loopI:F2} mA · U = {loopI*.25:F2} V · N = {code}\nRésolution = {reso:F3} °C ({(reso<=.1?"conforme":"insuffisante")} pour 0,1 °C)",text);break;
    case "energy":
     value=Mathf.Round(Slider("COP de la climatisation · salle de 20 kW, onduleur 94 %, éclairage 1 kW",1.5f,7f)*10)/10f;
     double pOnd=20/.94,pFroid=pOnd/value,pTot=pOnd+pFroid+1;
     GUILayout.Label($"COP = {value:F1}\nClimatisation = {pFroid:F2} kW · total = {pTot:F2} kW\nPUE = {pTot/20:F2} ({(pTot/20<=1.5?"objectif atteint":"au-dessus de 1,5")})\nCoût annuel = {pTot*8760*.2:F0} €",text);break;
    case "fiber":
     value=Mathf.Round(Slider("Longueur de fibre (km) · monomode 1 310 nm, 4 connecteurs, 2 soudures",1,40));
     double lossF=value*.35+2.2,prF=-5-lossF;
     GUILayout.Label($"L = {value} km\nPertes = {lossF:F2} dB · reçu = {prF:F2} dBm\nMarge = {prF+20-3:F2} dB ({(prF+20-3>=0?"liaison garantie":"insuffisante")})\nAller-retour OTDR = {2*value*1000*1.468/3e8*1e6:F1} µs",text);break;
    case "cooling":
     value=Mathf.Round(Slider("Rapport cyclique MLI (%) · ventilateur 12 V",0,100));
     GUILayout.Label($"α = {value} %\nTension moyenne = {value/100f*12:F2} V\nValeur efficace = {Math.Sqrt(value/100.0)*12:F2} V",text);break;
    case "current":
     value=Mathf.Round(Slider("Facteur de puissance (%) · baie de 5,5 kW sous 230 V, disjoncteur 32 A",60,100));
     double iI=5500/(230*value/100.0),pkI=iI*Math.Sqrt(2),vhI=2.5+.04*pkI,vsI=1.65+.82*.04*pkI;
     GUILayout.Label($"cos φ = {value/100f:F2} · I = {iI:F2} A ({(iI<=25.6?"≤ 25,6 A : conforme":"> 25,6 A : surcharge")})\nS = {230*iI/1000:F2} kVA · Q = {230*iI*Math.Sqrt(1-value*value/10000.0)/1000:F2} kvar\nCapteur Hall : jusqu’à {vhI:F2} V · soustracteur (G = 0,82) : jusqu’à {vsI:F2} V ({(vsI<=3.3?"dans la plage du CAN":"saturation")})\nRésolution 12 bits = {3.3/4096/(.82*.04)*1000:F1} mA",text);break;
    case "spectrum":
     value=Mathf.Round(Slider("Fréquence d’échantillonnage fe (Hz) · N = 1 024 points, engrènement à 641 Hz",400,4000)/50)*50;
     double fa=Math.Abs(641.3-Math.Round(641.3/value)*value);
     GUILayout.Label($"fe = {value} Hz · Nyquist = {value/2} Hz\nRésolution Δf = {value/1024:F3} Hz\nRaie d’engrènement vue à {fa:F1} Hz ({(641.3>value/2?"repliée : filtre anti-repliement nécessaire":"non repliée")})\nDéfaut de roulement attendu à 88,3 Hz",text);break;
    case "pid":
     value=Mathf.Round(Slider("Gain Kp (%/°C) en P seul · procédé 2/(1 + 15p)³, échelon de 30 °C",0,8)*10)/10f;
     double errP=30/(1+2*value),gmP=value>0?-20*Math.Log10(value/4):999;
     GUILayout.Label($"Kp = {value:F1} %/°C\nErreur statique = {errP:F2} °C\nMarge de gain = {(gmP>900?"infinie":gmP.ToString("F1")+" dB")} ({(value<4?"stable":"instable : pompage pour Ku = 4")})\nAjoutez l’action intégrale pour annuler l’erreur.",text);break;
    case "conveyor":
     value=Mathf.Round(Slider("Rapport cyclique α (%) · bus 48 V, k = 0,12, R = 0,8 Ω, charge 0,246 N·m",0,100));
     double iC=.246/.12,uC=value/100.0*48,wC=Math.Max(0,(uC-.8*iC)/.12),vC=wC*.05/20;
     GUILayout.Label($"α = {value} % · Umoy = {uC:F1} V\nCourant = {iC:F2} A · Ω = {wC:F0} rad/s\nVitesse du tapis = {vC:F3} m/s ({(Math.Abs(vC-.8)<=.04?"conforme":"hors consigne 0,8 ± 0,04")})\nOndulation à 20 kHz = {value/100.0*(1-value/100.0)*48/(2e-3*20000):F2} A",text);break;
    case "antenna":
     value=Mathf.Round(Slider("Angle d’ouverture horizontal θH (°) · θV = 14°, capteur à 30° de l’axe, 1,5 km en ville",30,360));
     double gA=10*Math.Log10(.7*41253/(value*14)),offA=value>=360?0:Math.Min(20,12*Math.Pow(30/value,2)),lA=31.2+35*Math.Log10(1500),prA=14+gA-offA-1.9-lA;
     GUILayout.Label($"θH = {value}°\nGain ≈ {gA:F1} dBi · hors axe {offA:F1} dB\nAffaiblissement = {lA:F1} dB · reçu {prA:F1} dBm\nMarge SF9 = {prA+129:F1} dB ({(prA+129>=10?"conforme":"insuffisante")})",text);break;
    case "modulation":
     value=Mathf.Round(Slider("Bits par symbole n · canal de 25 kHz, β = 0,25, S/B mesuré 22 dB",1,10));
     int states=1<<(int)value;double rateM=value*20,snrNeed=value<=1?7:value<=2?10:3*value+5;
     GUILayout.Label($"n = {value} bit(s) · M = {states} états\nDébit à 20 kBd = {rateM:F0} kbit/s (besoin 48)\nS/B exigé ≈ {snrNeed:F0} dB ({(snrNeed<=22?"accessible":"trop exigeant")})\nShannon : {25*Math.Log(1+Math.Pow(10,2.2),2):F0} kbit/s",text);break;
    default:GUILayout.Label("Rassemblez les résultats des bancs puis ouvrez le TP complet pour rendre votre avis.",text);break;
   }
  }
 }
}
