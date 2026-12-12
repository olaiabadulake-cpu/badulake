// Filtro de tacos e insultos antes de publicar (Tarea 12.1, D-066; lo pidió David Pardo).
// Se aplica a lo que se publica de un badulake (barrio, ciudad, provincia, descripción y dirección).
// No sustituye a la moderación (botón «Denunciar», Tarea 13): solo evita lo más evidente.
//
// Cómo decide, para no dar falsos positivos:
// - Palabras enteras: «disputa», «computadora» o «imputado» no contienen el taco «puta».
// - Sin tildes ni mayúsculas (la ñ se conserva: «coño» no es «cono»).
// - Letras alargadas solo si se repiten 3 o más veces («mieeerda»): así «cazo» no se confunde con «cazzo».
// - Cifras por letras dentro de una palabra («m1erda», «put4») y letras sueltas seguidas («p u t a»).
// Las lenguas principales de Badulake: castellano, euskera, catalán, gallego, inglés, francés,
// portugués, italiano y alemán. Se quitaron a propósito palabras con otro significado normal
// (por ejemplo «perra», «retrasado», «porra», «cerdo», «capullo», «marieta», «troia» o el francés «con»).

const LISTA = `
puta puto putas putos putada putero hijoputa hijaputa gilipollas gilipolla cabron cabrona cabrones cabronas
coño coñazo joder jodido jodida jodidos jodidas mierda mierdas maricon maricones marica bollera tortillera
zorra zorras zorron guarra guarras polla pollas follar follando imbecil imbeciles subnormal subnormales
mongolo mongola idiota idiotas estupido estupida estupidos estupidas sudaca sudacas negrata panchito
putakume putakumea kabroi kabroia kabroiak zakila zakil mekaguen mekauen marikoi marikoia
collons cony merda cabro cabrons malparit malparida malparits gilipolles
carallo
fuck fucking fucked fucker fuckers motherfucker shit shitty bullshit bitch bitches bastard bastards asshole assholes
arsehole cunt cunts dickhead slut sluts whore whores twat wanker retard retarded faggot fag nigger nigga moron morons idiot idiots
putain pute putes salope salopes connard connards connasse encule encules enculee batard batards nique niquer
pede tapette couille couilles chienne
caralho foda foder fodase cabrao buceta viado arrombado otario
cazzo cazzi vaffanculo stronzo stronza puttana coglione coglioni frocio
scheiße scheisse scheiß arschloch fotze hurensohn schlampe wichser ficken missgeburt schwuchtel
`;
const FRASES = ["me cago", "hijo de puta", "fill de puta", "fils de pute", "filho da puta", "fillo de puta"];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s" };

// Minúsculas, sin tildes (menos la ñ) y con las cifras de dentro de una palabra cambiadas por letras.
function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/ñ/g, "ñ")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[a-zñß]*[0-9@$][a-zñß0-9@$]*/g, (w) => (/[a-zñß]/.test(w) ? w.replace(/[0-9@$]/g, (c) => LEET[c] ?? c) : w));
}

const alargadas = (p: string) => p.replace(/(.)\1{2,}/g, "$1");
const PALABRAS = new Set(LISTA.trim().split(/\s+/).map(normalizar));

function palabrasDe(texto: string): string[] {
  const sueltas = normalizar(texto).split(/[^a-zñß]+/).filter(Boolean);
  const todas = [...sueltas];
  // Letras sueltas seguidas («p u t a», «p.u.t.a») se juntan en una palabra.
  let junto = "";
  for (const p of [...sueltas, ""]) {
    if (p.length === 1) junto += p;
    else {
      if (junto.length >= 3) todas.push(junto);
      junto = "";
    }
  }
  return todas;
}

// ¿Tiene algún taco o insulto?
export function esOfensivo(texto: string): boolean {
  if (!texto) return false;
  for (const p of palabrasDe(texto)) {
    if (PALABRAS.has(p)) return true;
    const corta = alargadas(p);
    if (corta !== p && PALABRAS.has(corta)) return true;
  }
  const seguido = " " + palabrasDe(texto).join(" ") + " ";
  return FRASES.some((f) => seguido.includes(` ${normalizar(f)} `));
}
