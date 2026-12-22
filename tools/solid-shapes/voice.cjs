// From the repository root: node tools/solid-shapes/voice.cjs
// Requires Windows PowerShell, the local Microsoft Tracy voice, Node and FFmpeg.
// Optional first argument: directory of previously recorded <key>.mp3 files.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const input = path.join(__dirname, 'lines.json');
const output = path.resolve(__dirname, '../../solid-shapes/a');
const template = path.join(__dirname, 'template.html');
const cueFile = path.resolve(__dirname, '../../../cues.json');
const lines = JSON.parse(fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, ''));
if (!lines || typeof lines !== 'object' || Array.isArray(lines)) throw Error('Expected a JSON object');
const keys = Object.keys(lines);
if (!keys.length || new Set(keys.map(k => k.toLowerCase())).size !== keys.length)
  throw Error('Prompt keys must be unique ignoring case');
for (const [name,line] of Object.entries(lines)) {
  if (!/^[A-Za-z0-9_-]+$/.test(name) || typeof line !== 'string' || !line.trim())
    throw Error('Invalid key/text: '+name);
}

function synthesize(dir) {
  const command = [
    '[Console]::OutputEncoding = [Text.Encoding]::UTF8',
    "$ErrorActionPreference = 'Stop'",
    'Add-Type -AssemblyName System.Runtime.WindowsRuntime',
    '[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]',
    '[void][Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]',
    '$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::new()',
    "$voice.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object DisplayName -eq 'Microsoft Tracy'",
    "if ($voice.Voice.Language -ne 'zh-HK') { throw 'Missing Tracy zh-HK voice' }",
    '$voice.Options.SpeakingRate = 0.94',
    "$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation*' } | Select-Object -First 1",
    '$method = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])',
    '$lines = [IO.File]::ReadAllText($env:LOCAL_VOICE_JSON,[Text.Encoding]::UTF8) | ConvertFrom-Json',
    'foreach ($item in $lines.PSObject.Properties) {',
    '  $op = $voice.SynthesizeTextToStreamAsync([string]$item.Value)',
    '  $stream = $method.Invoke($null,@($op)).GetAwaiter().GetResult()',
    '  $wav = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)',
    "  $file = Join-Path $env:LOCAL_VOICE_DIR ($item.Name+'.wav')",
    '  $out = [System.IO.File]::Create($file)',
    '  try { $wav.CopyTo($out) } finally { $out.Dispose(); $wav.Dispose(); $stream.Dispose() }',
    '}',
    '$voice.Dispose()'
  ].join('\n');
  execFileSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',command], {
    windowsHide:true, stdio:'inherit',
    env:{...process.env, LOCAL_VOICE_JSON:input, LOCAL_VOICE_DIR:dir}
  });
}

const rate = 16000;
const gap = Math.round(rate * 0.12);
const limit = Math.floor(rate * 38.1); // 48 kbps + frame padding, under 230 KB
const raw = ['-f','s16le','-ar',String(rate),'-ac','1'];
const trim = 'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-55dB,areverse,silenceremove=start_periods=1:start_silence=0.12:start_threshold=-55dB,areverse,volume=2dB';
function ffmpeg(args, data) {
  return execFileSync('ffmpeg', ['-nostdin','-loglevel','error',...args], {
    input:data, windowsHide:true, maxBuffer:32 * 1024 * 1024
  });
}
function decode(src, isWave = false) {
  return ffmpeg(['-i',src, ...(isWave ? ['-af',trim] : []), ...raw, 'pipe:1']);
}
function pack(dir, isWave) {
  const groups = [];
  let group;
  for (const name of keys) {
    const pcm = decode(path.join(dir, name + (isWave ? '.wav' : '.mp3')), isWave);
    const samples = pcm.length / 2;
    if (samples < rate / 10 || samples + gap * 2 > limit) throw Error('Bad length: ' + name);
    if (!group || group.samples + samples + gap > limit) {
      group = {clips:[], samples:gap};
      groups.push(group);
    }
    group.clips.push({name, pcm, samples, start:group.samples});
    group.samples += samples + gap;
  }
  return groups;
}

// Check each cue against its original waveform after a full MP3 round trip.
function verify(group, file, index, cues) {
  const decoded = decode(file);
  // Some MP3 demuxers retain up to one final frame of padding.
  if (Math.abs(decoded.length/2 - group.samples) > 576)
    throw Error('Timing mismatch: '+decoded.length/2+' versus '+group.samples);
  let worst = 1;
  for (const {name, pcm, samples, start} of group.clips) {
    const [n, at, duration] = cues[name];
    if (n !== index || Math.round(at*rate) !== start || Math.round(duration*rate) !== samples)
      throw Error('Cue mismatch: '+name);
    let srcPower = 0, dstPower = 0, dot = 0;
    for (let i=0; i<samples; i++) {
      const a = pcm.readInt16LE(i*2), b = decoded.readInt16LE((start+i)*2);
      srcPower += a*a;
      dstPower += b*b;
      dot += a*b;
    }
    const correlation = dot / Math.sqrt(srcPower*dstPower);
    if (dstPower / samples < 100 || !(correlation > 0.9)) throw Error('Audio mismatch: '+name);
    worst = Math.min(worst, correlation);
    for (let i = start-gap*0.75; i < start-gap*0.25; i++) {
      if (Math.abs(decoded.readInt16LE(i*2)) > 50) throw Error('No silence before '+name);
    }
  }
  console.log(index+'.mp3', group.clips.length+' clips', group.samples/rate+' s',
              fs.statSync(file).size+' bytes', 'min correlation', worst.toFixed(4));
}

const reuse = process.argv[2] && path.resolve(process.argv[2]);
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'solid-voice-'));
const cues = Object.create(null);
try {
  if (!reuse) synthesize(scratch);
  const groups = pack(reuse || scratch, !reuse);
  const silence = Buffer.alloc(gap*2);
  const results = groups.map((group,index) => {
    const parts = [silence];
    for (const {name,pcm,samples,start} of group.clips) {
      cues[name] = [index,start/rate,samples/rate];
      parts.push(pcm,silence);
    }
    const file = path.join(scratch,index+'.mp3');
    // MPEG-1 Layer III avoids the extra half-frame delay of some MPEG-2 decoders.
    ffmpeg([...raw,'-i','pipe:0','-ar','32000','-codec:a','libmp3lame','-b:a','48k','-write_xing','1',file],Buffer.concat(parts));
    if (fs.statSync(file).size > 230000) throw Error('Oversize sprite: '+file);
    verify(group,file,index,cues);
    return file;
  });
  if (Object.keys(cues).length !== keys.length) throw Error('Incomplete cues');
  const json = JSON.stringify(cues);
  const html = fs.existsSync(template) ? fs.readFileSync(template,'utf8') : '';
  const pattern = /^const CUES=(.+);$/m;
  fs.mkdirSync(output,{recursive:true});
  results.forEach(file => fs.copyFileSync(file,path.join(output,path.basename(file))));
  if (pattern.test(html)) {
    fs.writeFileSync(template,html.replace(pattern,'const CUES='+json+';'));
    console.log('Updated',template);
  } else {
    fs.writeFileSync(cueFile,json+'\n');
    console.log('Wrote',cueFile);
  }
} finally {
  for (const file of fs.readdirSync(scratch)) fs.unlinkSync(path.join(scratch,file));
  fs.rmdirSync(scratch);
}
