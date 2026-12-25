import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
from pathlib import Path
sr=48000;D=10;n=sr*D;t=np.arange(n)/sr;rng=np.random.default_rng(47);a=np.zeros(n)
def noiseband(x,lo,hi):
 return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=sr,output='sos'),x)
# Original gentle two-note pad, outdoor wind, room ambience.
a+=.025*(np.sin(2*np.pi*110*t)+.5*np.sin(2*np.pi*165*t+.4*np.sin(t*2)))*(.6+.4*np.sin(t*.7)**2)
a+=.009*noiseband(rng.normal(size=n),130,1600)*(t<2.6)
def add(at,d,fn):
 k=int(at*sr);m=min(int(d*sr),n-k);v=np.arange(m)/sr;a[k:k+m]+=fn(v)
for at in [.15,.62,1.08,1.55,2.04,2.9,3.35,3.81,4.18]:
 add(at,.23,lambda z:.075*(np.sin(2*np.pi*(95*z-60*z*z))+ .3*noiseband(rng.normal(size=len(z)),130,850))*np.exp(-z*22))
for at in [.43,1.72]:
 add(at,.38,lambda z:.022*np.sin(2*np.pi*(1800*z+170*z*z+30*np.sin(z*18)))*np.sin(np.pi*z/.38)**2)
# Mechanical sign click and magical tone reveal
add(6.45,.17,lambda z:.08*noiseband(rng.normal(size=len(z)),550,5700)*np.exp(-z*32))
for f,at in [(330,6.45),(440,6.54),(660,6.66),(880,6.80)]:
 add(at,.9,lambda z,f=f:.043*np.sin(2*np.pi*f*z)*np.exp(-z*3.2)*np.minimum(z*80,1))
# Door creak and portal hum.
add(8.14,1.65,lambda z:.037*(np.sin(2*np.pi*(92*z+13*z*z+2*np.sin(12*z)))+.24*noiseband(rng.normal(size=len(z)),280,2600))*np.sin(np.pi*z/1.65)**2)
add(8.35,1.65,lambda z:.038*(np.sin(2*np.pi*55*z)+.55*np.sin(2*np.pi*82.4*z))*np.minimum(z*2,1))
a*=np.minimum(t/.15,1)*np.minimum((D-t)/.32,1); a=np.tanh(a*2.5)
wavfile.write(Path(__file__).parent/'sound.wav',sr,(a*32767).astype(np.int16))
