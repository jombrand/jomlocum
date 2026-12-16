"""Original instrumental bed for the LocumJom pitch videos. Synthesised here (own composition, no samples) = royalty-free.
A minor-ish friendly pulse, 96 bpm, 30 s, fade in/out. Run: python3 -I bed.py -> bed.wav"""
import numpy as np, wave
SR=44100; BPM=96; DUR=30.0; beat=60/BPM
t=np.arange(int(SR*DUR))/SR
out=np.zeros((2,len(t)))
def midi(n): return 440*2**((n-69)/12)
def env(n,a=.01,r=.2):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR)
    e[:na]=np.linspace(0,1,na); e[-nr:]=np.linspace(1,0,nr); return e
def tone(f,d,kind='sine'):
    n=int(d*SR); x=np.arange(n)/SR
    w=np.sin(2*np.pi*f*x)+.25*np.sin(2*np.pi*2*f*x)+.08*np.sin(2*np.pi*3*f*x)
    if kind=='pad': w=np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.004*x)+.3*np.sin(2*np.pi*2*f*x)
    return w*env(n,.02 if kind!='pad' else .6,.25 if kind!='pad' else .9)
def add(sig,start,pan=0.0,g=.1):
    i=int(start*SR); j=min(len(t),i+len(sig)); 
    if i>=len(t): return
    s=sig[:j-i]; out[0,i:j]+=s*g*(1-pan)/1; out[1,i:j]+=s*g*(1+pan)/1
# chords (2 bars each, 4 beats/bar): Am9, Fmaj7, C, G -> friendly
prog=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,66]]
bar=4*beat
for b in range(int(DUR/bar)+1):
    ch=prog[(b//2)%4]
    if b%2==0:
        for n in ch: add(tone(midi(n),bar*2,'pad'),b*bar,0,.045)
    # bass on beats 1 and 3
    add(tone(midi(ch[0]-12),beat*1.6),b*bar,0,.16); add(tone(midi(ch[0]-12),beat*1.2),b*bar+2*beat,0,.12)
    # arpeggio eighths
    for k in range(8):
        n=ch[[0,1,2,3,2,1,2,3][k]]+12
        add(tone(midi(n),beat*.9),b*bar+k*beat/2,(-.3 if k%2 else .3),.05 if k%2 else .065)
    # soft kick on 1,3 + hat on offbeats
    for k in (0,2):
        n=int(.25*SR);x=np.arange(n)/SR;f=95*np.exp(-x*18)+40
        add(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*9),b*bar+k*beat,0,.28)
    rng=np.random.default_rng(b)
    for k in range(8):
        if k%2==1:
            n=int(.05*SR); add(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*90),b*bar+k*beat/2,.4,.03)
fade=np.minimum(1,np.minimum(t/1.5,(DUR-t)/2.5))
out*=fade
out*= .85/np.max(np.abs(out))
pcm=(out.T*32767).astype('<i2')
with wave.open('bed.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
print('bed.wav',DUR,'s')
