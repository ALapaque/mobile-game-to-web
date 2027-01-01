"""Prépare les deux modèles de voix.py dans un dossier : python3 voix-modeles.py <dossier>. Laisse <dossier>/vox et <dossier>/sherpa-onnx-whisper-small."""
import json, math, os, subprocess, sys
D = os.path.abspath(sys.argv[1]); M = D + '/vox'; ICI = os.path.dirname(os.path.abspath(__file__)); os.makedirs(M, exist_ok=True)
def prend(u, f): subprocess.run(['curl', '-sSfL', '--retry', '5', '-o', f, u], check=True)
for f in 'config.json audiovae.pth model.safetensors special_tokens_map.json tokenization_voxcpm2.py tokenizer.json tokenizer_config.json'.split(): prend(f'https://huggingface.co/openbmb/VoxCPM2/resolve/7936080b41163874f38610f46f438e2c0757f9fd/{f}', f'{M}/{f}')
c = json.load(open(M + '/config.json')); c.update(dtype='float32', max_length=1024); json.dump(c, open(M + '/config.json', 'w'))   # cinq fois plus vite sans carte graphique
prend('https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2', D + '/w.tar.bz2'); subprocess.run(['tar', 'xjf', D + '/w.tar.bz2', '-C', D], check=True); os.remove(D + '/w.tar.bz2')
for f in ('small-encoder.onnx', 'small-decoder.onnx'): os.remove(f'{D}/sherpa-onnx-whisper-small/{f}')      # seules les versions légères servent

# Le décodeur en ONNX : trois fois plus rapide, même résultat
import torch, torch.nn.functional as F, onnxruntime as o
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f, *a, **k: f
from voxcpm import VoxCPM
E = VoxCPM.from_pretrained(M, load_denoiser=False, optimize=False, device='cpu'); V, E = E, E.tts_model.feat_decoder.estimator.eval().float(); vu, f = [], E.forward
def espion(*a, **k): vu.append((a, k)); raise KeyboardInterrupt
E.forward = espion
try: V.generate(text='(calme)Bonjour.', reference_wav_path=ICI + '/timbre-fr.flac', max_len=5)
except KeyboardInterrupt: pass
E.forward = f; a, k = vu[0]; a = tuple(x.detach().clone().float() for x in (*a, *k.values())); n = ['x', 'mu', 't', 'cond', 'dt'][:len(a)]; vrai = F.scaled_dot_product_attention
def attention(q, k, v, attn_mask=None, dropout_p=0., is_causal=False, scale=None, enable_gqa=False):
    if k.shape[-3] != q.shape[-3]: z = q.shape[-3] // k.shape[-3]; k = k.repeat_interleave(z, -3); v = v.repeat_interleave(z, -3)
    w = q @ k.transpose(-1, -2) * (scale or 1 / math.sqrt(q.shape[-1]))
    if is_causal: w = w + torch.full((w.shape[-2], w.shape[-1]), -1e9).triu(1)
    if attn_mask is not None: w = w.masked_fill(~attn_mask, -1e9) if attn_mask.dtype == torch.bool else w + attn_mask
    return w.softmax(-1) @ v
with torch.no_grad():
    F.scaled_dot_product_attention = attention
    torch.onnx.export(E, a, M + '/dit.onnx', input_names=n, output_names=['y'], dynamic_axes={i: {0: 'b'} for i in n + ['y']}, opset_version=17, dynamo=False)
    F.scaled_dot_product_attention = vrai; r = f(*a)
S = o.InferenceSession(M + '/dit.onnx'); s = {z.name for z in S.get_inputs()}; e = float(abs(S.run(None, {i: v.numpy() for i, v in zip(n, a) if i in s})[0] - r.numpy()).max()); print('écart', e)
if not e < .01: os.remove(M + '/dit.onnx'); sys.exit('décodeur mal exporté')
