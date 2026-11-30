function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      deepFreeze(item);
    }
  } else {
    for (const key of Object.keys(value)) {
      deepFreeze(value[key]);
    }
  }
  return Object.freeze(value);
}

function deepCloneJson(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => deepCloneJson(item));
  }
  const copy = {};
  for (const key of Object.keys(value)) {
    copy[key] = deepCloneJson(value[key]);
  }
  return copy;
}

export const DOOR_DATES = Object.freeze(
  Array.from({ length: 24 }, (_, index) => {
    const day = String(index + 1).padStart(2, '0');
    return `2026-12-${day}`;
  })
);

const RAW_SEED_CALENDAR = {
  id: 'gaby-2026',
  to: 'Gaby',
  from: 'Sebas',
  lang: 'es',
  wrapper: 'sobre',
  theme: 'clasico',
  startDate: '2026-12-01',
  days: 24,
  timezone: 'Europe/Madrid',
  doors: {
    '1': {
      text: 'Hola mi amorcito, quise hacerte un detalle diferente para empezar diciembre. Vamos a jugar un juego, este es tu calendario de adviento 🫢 Durante 24 días vas a recibir un pequeño regalo, ya sea un mensaje, una foto o un cupón para que lo puedas canjear luego \nSolo quería sacarte una sonrisa cada día este mes\nTe amo muchísimo \nPD. Esta es la primera foto que tenemos juntos ',
      photos: [
        {
          type: 'asset',
          url: './assets/media/door-01.png',
          mime: 'image/png',
          name: 'door-01.png',
        },
      ],
    },
    '2': {
      text: 'Mi amor, hoy solo quería dejarte unas palabras para que, en medio de todo el ruido de los exámenes, no te olvides de quién eres.\nA veces el cansancio y la presión de la maestría nos hacen dudar de nuestra propia fuerza, pero yo te veo y encuentro a una mujer increíblemente inteligente, dedicada y capaz. El camino que estás recorriendo exige mucho, sí, pero cada hora de estudio y cada esfuerzo silencioso te están preparando para llegar tan lejos como te lo propongas.\nNo se rinda, amor. Confía en todo lo que ya has construido, respira hondo y sigue brillando a tu manera, exactamente como lo has hecho hasta hoy.\nEl versículo del día es Josué 1:9: «Sé fuerte y valiente. No tengas miedo ni te desanimes, porque Dios te acompañará a dondequiera que vayas».',
    },
    '3': {
      text: 'Boungiorno amorcito un recordatorio de que te amo mucho \nCuéntame te acuerdas te esta foto? \nEl versículo del día es Filipenses 1:3: «Cada vez que pienso en ustedes, le doy gracias a mi Dios».',
      photos: [
        {
          type: 'asset',
          url: './assets/media/door-03.jpg',
          mime: 'image/jpeg',
          name: 'door-03.jpg',
        },
      ],
    },
    '4': {
      text: 'Mi amorcito, hoy solo quería recordarte algo simple: está bien ir paso a paso.\nA veces nos preocupamos tanto por lo que viene después, que se nos olvida disfrutar lo que ya tenemos enfrente. Deseo que hoy te regales un respiro, que vivas tu día con calma y que te permitas sonreír por las cosas pequeñas que hacen que la vida valga la pena.\nEl versículo del día es Eclesiastés 3:1: «Todo tiene su momento oportuno; hay un tiempo para todo lo que se hace bajo el cielo».',
    },
    '5': {
      text: 'Tiene tu risa una calma bonita,\nde esas que arreglan el día más gris,\ny en tu mirada la paz me visita,\nbasta un segundo para hacerme feliz.\nEl versículo del día es Cantares 4:7: «Toda tú eres hermosa, amada mía, y no hay defecto alguno en ti».',
    },
    '6': {
      text: 'El versículo del día es 1 Juan 4:18: «En el amor no hay temor, sino que el perfecto amor echa fuera el temor».',
      audio: {
        type: 'asset',
        url: './assets/media/door-06.webm',
        mime: 'audio/webm',
        name: 'door-06.webm',
      },
    },
    '7': {},
    '8': {},
    '9': {},
    '10': {},
    '11': {},
    '12': {},
    '13': {},
    '14': {},
    '15': {},
    '16': {},
    '17': {},
    '18': {},
    '19': {},
    '20': {},
    '21': {},
    '22': {},
    '23': {},
    '24': {},
  },
};

export const SEED_CALENDAR = deepFreeze(RAW_SEED_CALENDAR);

export function createDefaultCalendar() {
  return deepCloneJson(SEED_CALENDAR);
}
