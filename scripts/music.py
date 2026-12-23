"""Render three original electronic demos and normalized waveform envelopes."""
import subprocess, json
import numpy as np
from scipy.signal import butter, sosfilt
rate = 44100
rng = np.random.default_rng(37)
peaks = []
for i, (bpm, root) in enumerate([(126, 55), (118, 49), (134, 61.735)]):
    beat = 60/bpm
    mix = np.zeros(int(rate*128*beat))
    def add(b, data):
        k = int(rate*b*beat)
        if k < len(mix):
            mix[k:k+len(data)] += data[:len(mix)-k]
    t = np.arange(int(rate*beat))/rate
    noise = rng.normal(size=t.size)
    hat = sosfilt(butter(2, 8000, 'high', fs=rate, output='sos'), noise)
    kick = np.sin(2*np.pi*(48*t+2.2*(1-np.exp(-50*t))))*np.exp(-9*t)
    for b in range(128):
        f = root*2**([0,-2,3,-5][(b//8+i)%4]/12)
        if not (64<=b<78):
            add(b,kick)
            for pos in ([.5,.75],[.25,.55],[.25,.5,.75])[i]:
                add(b+pos,.46*np.tanh(1.6*np.sin(6.283*f*t))*np.exp(-17*t)*(1-np.exp(-300*t)))
        add(b+.5,hat*.14*np.exp(-20*t))
        if b%2 and b>14:
            add(b,noise*.12*np.exp(-32*t))
        if b>=32:
            add(b+.26,hat*.07*np.exp(-62*t))
        if b%8==0:
            u=np.arange(int(beat*8*rate))/rate
            for r in [2,3,4.76,7.12]:
                add(b,.055*np.sin(6.283*f*r*u)*np.sin(np.pi*u/(beat*8))**2)
        for j in range(4):
            if (b*4+j+i)%8 not in [0,3,6] and b<64: continue
            phase=6.283*t*f*[4,6,8,9.51,12,8,6,4][(b*3+j+i)%8]
            pluck=(np.sin(phase+.8*np.sin(phase*2))+.4*np.sin(phase*1.006))*np.exp(-14*t)*np.minimum(t*400,1)
            for d in range(4):
                add(b+j*.25+d*.75,pluck*.16*.42**d)
    mix=np.tanh(mix*1.4)
    mix[-rate:]*=np.linspace(1,0,rate)
    peaks.append([round(float(np.max(abs(s)))*100) for s in np.array_split(mix, 177)])
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','1','-i','-','-b:a','160k',f'public/{i}.mp3'],input=mix.astype('f').tobytes(),check=True)
open('lib/peaks.json','w').write(json.dumps(peaks))
