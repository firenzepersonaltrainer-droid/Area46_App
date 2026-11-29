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
Benvenuto... in questa fase finale di ascolto somatico... guidata da Nous.

L'allenamento attivo si è concluso. Ora inizia il lavoro più profondo... insegnare al tuo sistema nervoso ad assorbire il carico... e a tornare spontaneamente al suo stato di equilibrio naturale.

Sdraiati a terra... supino sul tappetino.

Se hai a disposizione un box o una panca... appoggia delicatamente i polpacci con le ginocchia flesse a novanta gradi... per scaricare totalmente la colonna e il bacino. Altrimenti tieni le ginocchia piegate... con i piedi a terra.

Chiudi gli occhi...

Lascia cadere le braccia lungo i fianchi... oppure appoggia una mano sullo sterno... e l'altra sull'addome.

Porta ora l'attenzione... al contatto del tuo corpo con il pavimento.

Senti l'appoggio del sacro... la larghezza delle scapole... il retro della nuca...

Dove avverti tensione? Dove senti spazio e leggerezza?

Non cercare di correggere nulla con la forza... limitati a notarlo.

Iniziamo ora la respirazione decompressiva tridimensionale... a ritmo uno a due.

Inspira lentamente dal naso... per quattro secondi:
Uno... due... tre... quattro.

Senti l'aria che non si limita a sollevare il petto... ma espande le costole lateralmente... e scende verso il bacino... a trecentosessanta gradi.

Trattieni... un breve istante di quiete...

Ed espira morbido dalla bocca... per otto secondi:
Uno... due... tre... quattro... cinque... sei... sette... otto...
Svuota completamente l'aria... fino in fondo.

Ancora insieme...

Inspira dal naso... ampio e profondo:
Uno... due... tre... quattro.

E rilascia lentamente... come un sospiro senza fretta:
Uno... due... tre... quattro... cinque... sei... sette... otto...

Ad ogni espirazione prolungata... percepisci il corpo diventare più pesante... e affondare nel tappetino... di un millimetro in più.

Porta l'attenzione al viso... e alla mandibola.
I tuoi denti si toccano? Se si toccano... schiudili leggermente.
Lascia cadere la lingua sul fondo della bocca... ammorbidisci la fronte... e lo spazio tra le sopracciglia.

Le tue spalle non devono più sostenere nulla... lasciale scendere... lontane dalle orecchie.

Ascolta ora... il battito del tuo cuore.
Non provare a controllarlo.

Senti come il prolungarsi dell'espirazione invia un segnale chiaro al nervo vago:
il corpo è al sicuro... la fatica è terminata... l'energia torna al centro.

Continua per qualche altro respiro a questo ritmo naturale...
Goditi questa sensazione di decompressione... e spazio interno.

Quando ti senti pronto... muovi lentamente le dita delle mani e dei piedi... riapri gli occhi con calma... e riprenditi il tuo tempo.

Ottimo lavoro.
"""

TEXT_SEDUTA_B = """
Benvenuto... in questo spazio di integrazione somatica di Nous.

L'allenamento dinamico si è concluso. Ora diamo al sistema nervoso il tempo di memorizzare la facilità del gesto... attraverso la calma.

Sdraiati a terra... oppure siediti comodo con la schiena alla parete. Chiudi gli occhi... e lascia cadere le spalle... morbide... senza alcuna rigidità.

Iniziamo con cinque respiri di Sospiro Fisiologico: il reset naturale più rapido per disattivare lo stato di allarme.

Insieme...
Inspira dal naso...
Altro piccolo sorso d'aria in cima...
Ed espira lento e prolungato dalla bocca... lasciando andare ogni residuo di fatica...

Di nuovo...
Inspira...
Rabbocca in cima...
Ed espira morbido e profondo... svuotando tutto...

Ancora...
Inspira dal naso...
Piccolo sorso d'aria...
Ed espira a fondo... senti il torace che si decomprime completamente...

Ultima volta...
Inspira profondo...
Rabbocca...
Ed espira lungo... fino a svuotarti del tutto...

Meraviglioso. Ora passiamo al Box Breathing... la respirazione quadrata per stabilizzare la quiete:

Inspira: uno... due... tre... quattro.
Trattieni: uno... due... tre... quattro.
Espira: uno... due... tre... quattro.
Resta nel vuoto: uno... due... tre... quattro.

Ripetiamo insieme:
Inspira: uno... due... tre... quattro.
Trattieni: uno... due... tre... quattro.
Espira: uno... due... tre... quattro.
Vuoto: uno... due... tre... quattro.

Senti come la mente diventa limpida e ferma.
Rimani in questo ascolto... Hai lavorato con rispetto per il tuo corpo.
"""

def generate_ambient_pad(duration_sec, sample_rate=44100):
    t = np.linspace(0, duration_sec, int(sample_rate * duration_sec), endpoint=False)
    # Calda musica meditativa a 432 Hz:
    # Armonia rilassante con campane tibetane e drone sonoro
    # Frequenze armoniche: 108Hz, 135Hz, 216Hz, 270Hz, 432Hz
    f_list = [108.0, 135.0, 216.0, 270.0, 432.0]
    weights = [0.38, 0.24, 0.20, 0.12, 0.06]
    music = np.zeros_like(t)
    for f, w in zip(f_list, weights):
        # Battimento lento onde theta (0.2 Hz)
        osc = np.sin(2 * np.pi * f * t) * 0.65 + np.sin(2 * np.pi * (f + 0.2) * t + 0.4) * 0.35
        music += w * osc
        
    # Respiro lento e profondo a 10 secondi
    breath_cycle = 0.72 + 0.28 * np.sin(2 * np.pi * (1.0 / 10.0) * t - np.pi / 2)
    music *= breath_cycle
    
    # Fade in 5s e fade out 6s
    fi = int(sample_rate * 5.0)
    fo = int(sample_rate * 6.0)
    music[:fi] *= np.linspace(0, 1, fi)
    music[-fo:] *= np.linspace(1, 0, fo)
    
    # Livello musicale chiaramente udibile, caldo e avvolgente
    music = (music / (np.max(np.abs(music)) + 1e-6)) * 0.24
    return music

ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY", "sk_af46f0e421b18e06a63031886d6c2fac9ed6681dccf2cec6")
# Brian: voce calda, rotonda, morbida e profonda
VOICE_ID = "nPczCjzI2devNBz1zQrb"

def create_voice_track(text, tmp_path):
    import urllib.request
    import json
    
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}"
    payload = {
        "text": text.strip(),
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.90,          # Altissima stabilità: voce rotonda, controllata e mai concitata
            "similarity_boost": 0.78,   # Calore e risonanza organica profonda
            "style": 0.0,              # Parlata distesa da meditazione, zero teatralità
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
