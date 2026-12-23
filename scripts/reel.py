"""Concert concept edit with procedural stage lights, projected particles and still cuts."""
import cv2 as cv, numpy as np, subprocess

w,h=1152,648
frames=[cv.resize(cv.imread(f'public/photo{i}.webp'),(w,768))[60:708] for i in range(4)]
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1152x648','-r','24','-i','-','-i','public/0.mp3','-af','afade=t=out:st=28:d=2','-shortest','-vcodec','libx264','-crf','21','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','public/reel.mp4'],stdin=subprocess.PIPE)
xyz=np.random.default_rng(36).uniform(-1,1,(3,1600))
for n in range(720):
    t=n/24
    beat=t*2.1
    shot=[0,2,0,3,1,1,2,0,1,3,3,1,0,2,1,3][int(beat//4)]
    power=.25+.75*np.exp(-3*(beat%1))
    layer=np.zeros((h,w,3),np.uint8)
    color=(30,36,240) if shot==1 else (180,180,180)
    for sign in [-1,1]:
        for j in range(14):
            a=.75*np.sin(1.6*t)+j*.054
            cv.line(layer,(576+sign*125,350),(int(576+sign*(125+460*np.tan(a))),-50),color,1,cv.LINE_AA)
    x,y,z=xyz
    d=(z-.27*t)%2+.08
    u=(576+550*(x*np.cos(t)+y*np.sin(t))/d).astype(int)
    v=(340+550*(x*np.sin(t)-y*np.cos(t))/d).astype(int)
    ok=(u>=0)&(u<w)&(v>=0)&(v<h)
    layer[v[ok],u[ok]]=255
    glow=cv.resize(cv.GaussianBlur(cv.resize(layer,(288,162)),(15,15),4),(w,h))
    f=cv.addWeighted(frames[shot],.55+.35*power,layer,.6*power,0)
    p.stdin.write(cv.addWeighted(f,1,glow,1.2,0).tobytes())
p.stdin.close()
assert p.wait()==0
