// VLT shared code - Copyright (c) THOTA HEMANTH NAGA SAI KUMAR
const $ = id => document.getElementById(id);
const RAW = `af|Afrikaans|Afrikaans;sq|Albanian|Shqip;am|Amharic|አማርኛ;ar|Arabic|العربية;hy|Armenian|Հայերեն;as|Assamese|অসমীয়া;az|Azerbaijani|Azərbaijan;eu|Basque|Euskara;be|Belarusian|Беларуская;bn|Bengali|বাংলা;bs|Bosnian|Bosanski;bg|Bulgarian|Български;ca|Catalan|Català;ceb|Cebuano|Cebuano;zh-CN|Chinese Simplified|中文 (简体);zh-TW|Chinese Traditional|中文 (繁體);co|Corsican|Corsu;hr|Croatian|Hrvatski;cs|Czech|Čeština;da|Danish|Dansk;nl|Dutch|Nederlands;en|English|English;eo|Esperanto|Esperanto;et|Estonian|Eesti;tl|Filipino|Filipino;fi|Finnish|Suomi;fr|French|Français;fy|Frisian|Frysk;gl|Galician|Galego;ka|Georgian|ქართული;de|German|Deutsch;el|Greek|Ελληνικά;gu|Gujarati|ગુજરાતી;ht|Haitian Creole|Kreyòl ayisyen;ha|Hausa|Hausa;haw|Hawaiian|ʻŌlelo Hawaiʻi;iw|Hebrew|עברית;hi|Hindi|हिन्दी;hmn|Hmong|Hmong;hu|Hungarian|Magyar;is|Icelandic|Íslenska;ig|Igbo|Igbo;id|Indonesian|Indonesia;ga|Irish|Gaeilge;it|Italian|Italiano;ja|Japanese|日本語;jw|Javanese|Basa Jawa;kn|Kannada|ಕನ್ನಡ;kk|Kazakh|Қазақша;km|Khmer|ខ្មែរ;rw|Kinyarwanda|Kinyarwanda;ko|Korean|한국어;ku|Kurdish|Kurdî;ky|Kyrgyz|Кыргызча;lo|Lao|ລາວ;la|Latin|Latina;lv|Latvian|Latviešu;lt|Lithuanian|Lietuvių;lb|Luxembourgish|Lëtzebuergesch;mk|Macedonian|Македонски;mg|Malagasy|Malagasy;ms|Malay|Melayu;ml|Malayalam|മലയാളം;mt|Maltese|Malti;mi|Maori|Māori;mr|Marathi|मराठी;mn|Mongolian|Монгол;my|Myanmar|မြန်မာ;ne|Nepali|नेपाली;no|Norwegian|Norsk;or|Odia|ଓଡ଼ିଆ;ps|Pashto|پښتو;fa|Persian|فارسی;pl|Polish|Polski;pt|Portuguese|Português;pa|Punjabi|ਪੰਜਾਬੀ;ro|Romanian|Română;ru|Russian|Русский;sm|Samoan|Gagana Samoa;gd|Scots Gaelic|Gàidhlig;sr|Serbian|Српски;st|Sesotho|Sesotho;sn|Shona|ChiShona;sd|Sindhi|سنڌي;si|Sinhala|සිංහල;sk|Slovak|Slovenčina;sl|Slovenian|Slovenščina;so|Somali|Soomaali;es|Spanish|Español;su|Sundanese|Basa Sunda;sw|Swahili|Kiswahili;sv|Swedish|Svenska;tg|Tajik|Тоҷикӣ;ta|Tamil|தமிழ்;tt|Tatar|Татарча;te|Telugu|తెలుగు;th|Thai|ไทย;tr|Turkish|Türkçe;tk|Turkmen|Türkmen;uk|Ukrainian|Українська;ur|Urdu|اردو;ug|Uyghur|ئۇيغۇرچە;uz|Uzbek|Oʻzbek;vi|Vietnamese|Tiếng Việt;cy|Welsh|Cymraeg;xh|Xhosa|isiXhosa;yi|Yiddish|ייִדיש;yo|Yoruba|Yorùbá;zu|Zulu|isiZulu`;
const LANGS = RAW.split(";").map(s => { const [code, en, nat] = s.split("|"); return {code, en, nat}; });
const byCode = c => LANGS.find(l => l.code === c) || LANGS[0];
const speechCode = c => ({iw: "he", jw: "jv", tl: "fil"}[c] || c);

const store = {
  get(k, d){ try{ const v = localStorage.getItem("vlt_" + k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem("vlt_" + k, JSON.stringify(v)); }catch(e){} }
};

// 5 voice styles (pitch/rate applied on top of the best voice installed for the language)
const PROFILES = [
  {id:"m1", name:"Male · Deep",     g:"male",    pitch:.75, rate:.95},
  {id:"m2", name:"Male · Clear",    g:"male",    pitch:.9,  rate:1},
  {id:"f1", name:"Female · Warm",   g:"female",  pitch:1.2, rate:1},
  {id:"f2", name:"Female · Bright", g:"female",  pitch:1.05,rate:1.05},
  {id:"n1", name:"Neutral",         g:"neutral", pitch:1,   rate:1}
];

function getVoices(){
  return new Promise(res => {
    const v = speechSynthesis.getVoices();
    if(v.length) return res(v);
    speechSynthesis.onvoiceschanged = () => res(speechSynthesis.getVoices());
    setTimeout(() => res(speechSynthesis.getVoices()), 1500);
  });
}
// Must be called inside a tap/click so mobile browsers allow speech later
function unlockSpeech(){
  try{ const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); }catch(e){}
}
// Speaks text; resolves true if a voice for that language exists on the device
async function speak(text, lang, forceVoice){
  const prof = PROFILES.find(p => p.id === store.get("profile", "f1")) || PROFILES[2];
  const pre = speechCode(lang).slice(0, 2).toLowerCase();
  const all = await getVoices();
  const match = all.filter(v => v.lang.toLowerCase().replace("_", "-").startsWith(pre));
  const pick = forceVoice || match.find(v => v.voiceURI === store.get("voiceURI", "")) || match[0];
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = speechCode(lang); u.pitch = forceVoice ? 1 : prof.pitch; u.rate = forceVoice ? 1 : prof.rate;
    if(pick){ u.voice = pick; u.lang = pick.lang; }
    const done = () => res(!!pick);
    u.onend = u.onerror = done;
    setTimeout(done, text.length * 160 + 6000);
    speechSynthesis.cancel(); speechSynthesis.resume(); speechSynthesis.speak(u);
  });
}
