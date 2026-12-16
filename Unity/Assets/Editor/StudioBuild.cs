using UnityEditor;
using UnityEditor.Build.Reporting;
using System.IO;
using System;
using UnityEngine;
public static class StudioBuild {
 [MenuItem("CP5LabStudio/Compiler Windows")]
 public static void Windows(){
  var root=Path.GetFullPath(Path.Combine(Application.dataPath,"../.."));
  string target=Path.Combine(root,"Builds","Windows");
  Directory.CreateDirectory(target);
  foreach(string id in new[]{"rc","filter","wifi","tdr","eib","campus"}){
   var go=AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Resources/"+id+".fbx");
   if(!go||go.GetComponentsInChildren<Renderer>().Length<30)throw new InvalidDataException(id+" : modèle incomplet");
  }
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
