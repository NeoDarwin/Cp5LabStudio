using UnityEditor;
using UnityEditor.Build.Reporting;
using System.IO;
using System;
using UnityEngine;
public static class StudioBuild {
 [Serializable] class Catalog { public Entry[] missions; }
 [Serializable] class Entry { public string id; }
 // Contrôle des maquettes de toutes les missions du catalogue (généré par outils/missions.py).
 static void CheckModels(){
  var catalog=JsonUtility.FromJson<Catalog>(File.ReadAllText(Path.Combine(Application.dataPath,"Resources","catalog.json")));
  foreach(var m in catalog.missions){
   var go=AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Resources/"+m.id+".fbx");
   if(!go||go.GetComponentsInChildren<Renderer>().Length<10)throw new InvalidDataException(m.id+" : modèle incomplet");
  }
 }
 // Jumeau numérique : build WebGL non compressé dans Web/unity, servi par le conteneur
 // (server.py y autorise WebAssembly). Web/unity/available.js signale sa présence à la version Web.
 [MenuItem("CP5LabStudio/Compiler WebGL (jumeau numérique)")]
 public static void WebGL(){
  var root=Path.GetFullPath(Path.Combine(Application.dataPath,"../.."));
  string target=Path.Combine(root,"Web","unity");
  CheckModels();
  PlayerSettings.WebGL.compressionFormat=WebGLCompressionFormat.Disabled;
  PlayerSettings.WebGL.decompressionFallback=false;
  PlayerSettings.WebGL.template="PROJECT:CP5";
  PlayerSettings.productName="CP5LabStudio";
  PlayerSettings.bundleVersion=File.ReadAllText(Path.Combine(root,"VERSION")).Trim();
  if(Directory.Exists(Path.Combine(target,"Build")))Directory.Delete(Path.Combine(target,"Build"),true);
  var result=BuildPipeline.BuildPlayer(new[]{"Assets/CP5LabStudio.unity"},target,BuildTarget.WebGL,BuildOptions.None);
  if(result.summary.result!=BuildResult.Succeeded)throw new Exception("Échec du build WebGL");
  File.WriteAllText(Path.Combine(target,"available.js"),"window.cp5Unity=true;\n");
  Debug.Log("Jumeau numérique WebGL prêt : "+target);
 }
 [MenuItem("CP5LabStudio/Compiler Windows")]
 public static void Windows(){
  var root=Path.GetFullPath(Path.Combine(Application.dataPath,"../.."));
  string target=Path.Combine(root,"Builds","Windows");
  Directory.CreateDirectory(target);
  CheckModels();
  var result=BuildPipeline.BuildPlayer(new[]{"Assets/CP5LabStudio.unity"},Path.Combine(target,"CP5LabStudio.exe"),BuildTarget.StandaloneWindows64,BuildOptions.None);
  if(result.summary.result!=BuildResult.Succeeded)throw new Exception("Échec du build CP5LabStudio");
  string from=Path.Combine(root,"Web");
  foreach(string file in Directory.GetFiles(from,"*",SearchOption.AllDirectories)){
   string output=Path.Combine(target,"Web",file.Substring(from.Length+1));
   Directory.CreateDirectory(Path.GetDirectoryName(output));
   File.Copy(file,output,true);
  }
 }
}
