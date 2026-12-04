import json,subprocess,sys,os,tempfile
# usage: kenburns.py plan.json audio.wav out.mp4 ; plan=[[img,dur,"in"|"out"],...]
plan=json.load(open(sys.argv[1])); aud=sys.argv[2]; out=sys.argv[3]; tmp=tempfile.mkdtemp(); parts=[]
for i,(img,d,mode) in enumerate(plan):
    n=int(round(d*30)); z0,z1=(1.0,1.10) if mode=="in" else (1.10,1.0)
    z=f"{z0}+({z1}-{z0})*on/{max(n-1,1)}"
    p=os.path.join(tmp,f"p{i}.mp4")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-loop","1","-i",img,"-vf",
      f"scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=1080x1920:fps=30,format=yuv420p",
      "-frames:v",str(n),"-c:v","libx264","-crf","17",p],check=True); parts.append(p)
l=os.path.join(tmp,"l.txt"); open(l,"w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i",l,"-i",aud,"-c:v","libx264","-crf","17","-pix_fmt","yuv420p","-c:a","aac","-ar","44100","-ac","1","-shortest",out],check=True)
print(out)
