import asyncio
import edge_tts
import av
import numpy as np
import os

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
PUBLIC_AUDIO_DIR = os.path.join(ROOT_DIR, "public", "audio")
os.makedirs(PUBLIC_AUDIO_DIR, exist_ok=True)

TEXT_SEDUTA_A = """
Benvenuto in questa fase finale di ascolto somatico guidata da Nous.
L'allenamento attivo si è concluso. Ora inizia il lavoro più profondo: insegnare al tuo sistema nervoso ad assorbire il carico e a tornare spontaneamente al suo stato di equilibrio naturale.

Sdraiati a terra, supino sul tappetino.
Se hai a disposizione un box o una panca, appoggia i polpacci con le ginocchia flesse a novanta gradi, per scaricare totalmente la colonna e il bacino. Altrimenti tieni le ginocchia piegate con i piedi a terra.
Chiudi gli occhi. Lascia cadere le braccia lungo i fianchi, oppure appoggia una mano sullo sterno e l'altra sull'addome.

Porta ora l'attenzione al contatto del corpo con il pavimento.
Senti l'appoggio del sacro, la larghezza delle scapole, il retro della nuca.
Dove avverti tensione? Dove senti spazio e leggerezza?
Non cercare di correggere nulla con la forza. Limitati a notarlo.

Iniziamo ora la respirazione decompressiva tridimensionale, a ritmo uno a due.
Inspira lentamente dal naso per quattro secondi:
Uno... due... tre... quattro.
Senti l'aria che non si limita a sollevare il petto, ma espande le costole lateralmente e scende verso il bacino a trecentosessanta gradi.
Trattieni un breve istante di quiete...
Ed espira morbido dalla bocca, per otto secondi:
Uno... due... tre... quattro... cinque... sei... sette... otto.
Svuota completamente l'aria, fino in fondo.

Ancora insieme.
Inspira dal naso, ampio e profondo:
Uno... due... tre... quattro.
E rilascia lentamente, come un sospiro senza fretta:
Uno... due... tre... quattro... cinque... sei... sette... otto.
Ad ogni espirazione prolungata, percepisci il corpo diventare più pesante e affondare nel tappetino di un millimetro in più.

Porta l'attenzione al viso e alla mandibola.
I tuoi denti si toccano? Se si toccano, schiudili leggermente.
Lascia cadere la lingua sul fondo della bocca. Ammorbidisci la fronte e lo spazio tra le sopracciglia.
Le tue spalle non devono più sostenere nulla: lasciale scendere, lontane dalle orecchie.

Ascolta ora il battito del tuo cuore.
Non provare a controllarlo.
Senti come il prolungarsi dell'espirazione invia un segnale chiaro al nervo vago:
il corpo è al sicuro. La fatica è terminata. L'energia torna al centro.

Continua per qualche altro respiro a questo ritmo naturale.
Goditi questa sensazione di decompressione e spazio interno.
Quando ti senti pronto, muovi lentamente le dita delle mani e dei piedi, riapri gli occhi con calma e riprenditi il tuo tempo.
Ottimo lavoro.
"""

TEXT_SEDUTA_B = """
Benvenuto in questo spazio di integrazione somatica di Nous.
Hai completato la sequenza dinamica con clubbell, bat e flussi coordinativi. Ora diamo al cervello il tempo di memorizzare la facilità del gesto attraverso la calma.

Mettiti comodo. Puoi sederti a gambe incrociate con la schiena morbidamente appoggiata alla parete, oppure sdraiarti sul tappetino con un piccolo cuscino o un asciugamano sotto la nuca.
Chiudi gli occhi.
Lascia che le spalle scendano verso il basso, morbide, senza alcuna rigidità.

Iniziamo con cinque cicli di Sospiro Fisiologico: il reset naturale più rapido per disattivare lo stato di allarme del sistema nervoso autonomo.
Insieme:
Fai una prima inspirazione dal naso...
E senza espirare, prendi un secondo piccolo sorso d'aria per riaprire gli alveoli più profondi...
Ora lascia andare tutto dalla bocca con un lungo sospiro liberatorio...
(Pausa)
Di nuovo:
Inspira dal naso...
Altro piccolo rabbocco d'aria...
Ed espira lento e prolungato dalla bocca, svuotando tutto.
(Pausa)
Terza volta:
Inspira...
Rabbocca...
Ed espira morbido... lasciando andare ogni residuo di fatica.
(Pausa)
Ancora una volta:
Inspira dal naso...
Rabbocca in cima...
Ed espira a fondo... senti il torace che si decomprime completamente.
Ultima volta:
Inspira profondo...
Piccolo sorso d'aria...
Ed espira... fino a svuotarti del tutto.

Meraviglioso. Ora il tuo sistema nervoso è pronto per il ritmo del Box Breathing, la respirazione quadrata a quattro tempi per stabilizzare la concentrazione e la quiete.

Inspira dal naso contando:
Uno... due... tre... quattro.
Trattieni l'aria a polmoni pieni, con il corpo rilassato:
Uno... due... tre... quattro.
Espira morbido dal naso:
Uno... due... tre... quattro.
Resta nel vuoto polmonare, in pace assoluta:
Uno... due... tre... quattro.

Ripetiamo:
Inspira: uno... due... tre... quattro.
Trattieni: uno... due... tre... quattro.
Espira: uno... due... tre... quattro.
Vuoto: uno... due... tre... quattro.

Senti come la mente diventa limpida e ferma.
Il ritmo del respiro ha preso il comando, trasformando lo sforzo muscolare in stabilità, radicamento e lucidità.
Rimani in questo ascolto per tutto il tempo che desideri.
Hai lavorato con intelligenza e rispetto per il tuo corpo.
"""

def generate_ambient_pad(duration_sec, sample_rate=24000):
    t = np.linspace(0, duration_sec, int(sample_rate * duration_sec), endpoint=False)
    # Calda armonia a 432 Hz: radici D2 (72 Hz), A2 (108 Hz), D3 (144 Hz), F#3 (180 Hz), A3 (216 Hz)
    freqs = [72.0, 108.0, 144.0, 180.0, 216.0, 324.0]
    weights = [0.28, 0.22, 0.20, 0.16, 0.10, 0.04]
    pad = np.zeros_like(t)
    for f, w in zip(freqs, weights):
        osc1 = np.sin(2 * np.pi * f * t)
        osc2 = np.sin(2 * np.pi * (f + 0.3) * t + 0.5)
        osc3 = np.sin(2 * np.pi * (f - 0.3) * t + 1.2)
        pad += w * (0.5 * osc1 + 0.25 * osc2 + 0.25 * osc3)
    
    # Onda di respiro LFO lento (ciclo di 14 secondi)
    lfo = 0.65 + 0.35 * np.sin(2 * np.pi * (1.0 / 14.0) * t - np.pi / 2)
    pad = pad * lfo
    
    # Fade in di 4 secondi e fade out di 5 secondi
    fi = int(sample_rate * 4.0)
    fo = int(sample_rate * 5.0)
    pad[:fi] *= np.linspace(0, 1, fi)
    pad[-fo:] *= np.linspace(1, 0, fo)
    
    # Normalizza a livello soave di sottofondo (circa -20dB rispetto alla voce principale)
    pad = pad / (np.max(np.abs(pad)) + 1e-6) * 0.08
    return pad

ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY", "sk_af46f0e421b18e06a63031886d6c2fac9ed6681dccf2cec6")
# George: voce maschile calda, matura, profonda, narrativa da meditazione
VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"

def create_voice_track(text, tmp_path):
    import urllib.request
    import json
    
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}"
    payload = {
        "text": text.strip(),
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.82,          # Massima stabilità e calma
            "similarity_boost": 0.82,   # Fedeltà del timbro caldo e profondo
            "style": 0.05,             # Tono calmo, privo di enfasi teatrale o agitazione
            "use_speaker_boost": True
        }
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg"
        }
    )
    with urllib.request.urlopen(req) as resp:
        data = resp.read()
        with open(tmp_path, "wb") as f:
            f.write(data)
    print(f"🎙️ Generata traccia vocale ElevenLabs: {len(data)} bytes")

def mix_voice_and_music(voice_path, output_path):
    container = av.open(voice_path)
    in_stream = container.streams.audio[0]
    sample_rate = in_stream.rate or 44100  # Rilevamento dinamico automatico: zero assunzioni sul sample rate!
    
    frames = []
    for frame in container.decode(audio=0):
        frames.append(frame.to_ndarray())
    container.close()
    
    # La traccia vocale decodificata da PyAV è già in formato float32 compreso tra -1.0 e 1.0
    voice_audio = np.concatenate(frames, axis=1)[0].astype(np.float32) # mono 1D array
    total_samples = len(voice_audio)
    duration_sec = total_samples / sample_rate + 3.0 # 3 secondi di coda musicale rilassante
    
    pad_samples = int(duration_sec * sample_rate)
    music_pad = generate_ambient_pad(duration_sec, sample_rate)
    
    # Normalizza la voce per averla nitida, calda e chiara (picco a 0.85)
    max_voice = np.max(np.abs(voice_audio))
    if max_voice > 0.01:
        voice_audio = (voice_audio / max_voice) * 0.85
    
    # Prepara array combinato con la voce che sovrasta chiaramente la musica
    padded_voice = np.zeros(pad_samples, dtype=np.float32)
    padded_voice[:total_samples] = voice_audio
    
    mixed = padded_voice + music_pad[:pad_samples]
    max_val = np.max(np.abs(mixed))
    if max_val > 0.95:
        mixed = mixed / max_val * 0.95
    
    out_int16 = (mixed * 32767.0).astype(np.int16)
    
    # Scrivi con PyAV in MP3 al sample_rate esatto nativo della sorgente
    out_container = av.open(output_path, mode="w")
    out_stream = out_container.add_stream("mp3", rate=sample_rate)
    out_stream.bit_rate = 192000
    
    # Scrivi a blocchi di 2048 campioni
    block_size = 2048
    for i in range(0, len(out_int16), block_size):
        chunk = out_int16[i:i + block_size]
        if len(chunk) < block_size:
            chunk = np.pad(chunk, (0, block_size - len(chunk)))
        frame = av.AudioFrame.from_ndarray(chunk.reshape(1, -1), format="s16p", layout="mono")
        frame.rate = sample_rate
        for packet in out_stream.encode(frame):
            out_container.mux(packet)
            
    for packet in out_stream.encode(None):
        out_container.mux(packet)
    out_container.close()
    print(f"✅ Creato con successo: {output_path} ({duration_sec:.1f} secondi)")

def main():
    tmp_a = os.path.join(ROOT_DIR, "scratch", "voice_a_raw.mp3")
    tmp_b = os.path.join(ROOT_DIR, "scratch", "voice_b_raw.mp3")
    out_a = os.path.join(PUBLIC_AUDIO_DIR, "nous_seduta_a.mp3")
    out_b = os.path.join(PUBLIC_AUDIO_DIR, "nous_seduta_b.mp3")
    
    print("🎙️ Generazione voce umana realistica NOUS (ElevenLabs) Seduta A...")
    create_voice_track(TEXT_SEDUTA_A, tmp_a)
    print("🎵 Missaggio Voce + Musica Soave Ambient Seduta A...")
    mix_voice_and_music(tmp_a, out_a)
    
    print("🎙️ Generazione voce umana realistica NOUS (ElevenLabs) Seduta B...")
    create_voice_track(TEXT_SEDUTA_B, tmp_b)
    print("🎵 Missaggio Voce + Musica Soave Ambient Seduta B...")
    mix_voice_and_music(tmp_b, out_b)
    
    print("✨ Tutti i file audio di NOUS con ElevenLabs sono pronti e sincronizzati!")

if __name__ == "__main__":
    main()
