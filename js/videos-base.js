// Ejercicios de ejemplo para la sección "Rutinas".
// Vienen sin video: el coach pega el enlace de su propio video desde el panel.
export const EJERCICIOS_BASE = [
  // ---------- Principiante ----------
  {
    nombre: "Sentadilla con peso corporal", nivel: "principiante", grupo: "pierna", series: "3 × 12–15",
    descripcion: "El ejercicio base para aprender a mover la cadera y las rodillas con control.",
    puntos: ["Pies al ancho de hombros, puntas ligeramente hacia afuera", "Baja como si te sentaras en una silla", "Rodillas en la misma dirección que las puntas", "Pecho arriba y espalda neutra"],
  },
  {
    nombre: "Lagartijas inclinadas", nivel: "principiante", grupo: "pecho", series: "3 × 8–12",
    descripcion: "Con las manos en una banca o pared para construir fuerza antes de hacerlas en el piso.",
    puntos: ["Cuerpo recto de cabeza a talones", "Codos a unos 45° del cuerpo", "Baja hasta que el pecho casi toque la banca", "Empuja sin hundir la cadera"],
  },
  {
    nombre: "Jalón al pecho en polea", nivel: "principiante", grupo: "espalda", series: "3 × 10–12",
    descripcion: "Enseña a usar la espalda para jalar, no solo los brazos.",
    puntos: ["Agarre un poco más ancho que los hombros", "Saca el pecho y lleva la barra a la parte alta del pecho", "Junta los omóplatos al bajar", "Sube lento, sin dejar que el peso te jale"],
  },
  {
    nombre: "Puente de glúteo", nivel: "principiante", grupo: "gluteo", series: "3 × 15",
    descripcion: "Activa el glúteo y protege la espalda baja.",
    puntos: ["Talones cerca de la cadera", "Empuja con los talones", "Aprieta el glúteo 1 segundo arriba", "No arquees la espalda baja"],
  },
  {
    nombre: "Plancha frontal", nivel: "principiante", grupo: "abdomen", series: "3 × 20–40 s",
    descripcion: "Fortalece todo el abdomen y enseña a mantener el cuerpo firme.",
    puntos: ["Codos debajo de los hombros", "Aprieta abdomen y glúteo", "Cadera alineada, ni arriba ni abajo", "Respira de forma normal"],
  },

  // ---------- Intermedio ----------
  {
    nombre: "Press inclinado con mancuernas", nivel: "intermedio", grupo: "pecho", series: "4 × 8–10",
    descripcion: "Trabaja la parte alta del pecho con buen rango de movimiento.",
    puntos: ["Banca a 30–45°", "Omóplatos juntos y pegados a la banca", "Baja controlado hasta sentir el estiramiento", "Sube sin chocar las mancuernas"],
  },
  {
    nombre: "Remo con mancuerna a una mano", nivel: "intermedio", grupo: "espalda", series: "3 × 10–12 por lado",
    descripcion: "Desarrolla el grosor de la espalda y corrige diferencias entre lados.",
    puntos: ["Espalda paralela al piso y neutra", "Jala el codo hacia la cadera", "Aprieta la espalda arriba", "No gires el torso para subir el peso"],
  },
  {
    nombre: "Peso muerto rumano", nivel: "intermedio", grupo: "pierna", series: "4 × 8–10",
    descripcion: "Fortalece femorales y glúteos con la técnica de bisagra de cadera.",
    puntos: ["Rodillas ligeramente flexionadas y fijas", "Lleva la cadera hacia atrás", "Barra pegada a las piernas", "Baja hasta sentir el estiramiento del femoral"],
  },
  {
    nombre: "Press militar con mancuernas", nivel: "intermedio", grupo: "hombro", series: "4 × 8–10",
    descripcion: "El ejercicio principal para hombros fuertes y estables.",
    puntos: ["Sentado con la espalda apoyada", "Mancuernas a la altura de las orejas", "Empuja hacia arriba sin arquear la espalda", "Baja controlado"],
  },
  {
    nombre: "Curl con barra Z", nivel: "intermedio", grupo: "brazo", series: "3 × 10–12",
    descripcion: "Bíceps con un agarre más cómodo para las muñecas.",
    puntos: ["Codos pegados al cuerpo", "Sube sin balancear el torso", "Aprieta el bíceps arriba", "Baja en 2–3 segundos"],
  },

  // ---------- Avanzado ----------
  {
    nombre: "Sentadilla hack con pausa", nivel: "avanzado", grupo: "pierna", series: "4 × 6–8",
    descripcion: "Máxima tensión en el cuádriceps con una pausa abajo.",
    puntos: ["Pies a la mitad de la plataforma", "Baja profundo y pausa 2 segundos", "Sube sin bloquear las rodillas", "Mantén la espalda pegada al respaldo"],
  },
  {
    nombre: "Dominadas lastradas", nivel: "avanzado", grupo: "espalda", series: "4 × 6–8",
    descripcion: "Dominadas con peso extra para ganar fuerza y amplitud de espalda.",
    puntos: ["Empieza colgado con los brazos estirados", "Lleva el pecho hacia la barra", "Sin balanceo ni impulso", "Baja controlado hasta estirar"],
  },
  {
    nombre: "Fondos en paralelas con peso", nivel: "avanzado", grupo: "pecho", series: "3 × 8–10",
    descripcion: "Trabaja pecho bajo y tríceps con mucha carga.",
    puntos: ["Inclina el torso al frente para enfocar el pecho", "Baja hasta que los hombros queden a la altura de los codos", "No dejes caer los hombros", "Sube sin bloquear de golpe"],
  },
  {
    nombre: "Hip thrust con barra", nivel: "avanzado", grupo: "gluteo", series: "4 × 8–10",
    descripcion: "El mejor ejercicio para cargar pesado el glúteo.",
    puntos: ["Espalda alta apoyada en la banca", "Barbilla hacia el pecho", "Empuja con los talones hasta alinear rodillas y hombros", "Pausa 1 segundo arriba"],
  },
  {
    nombre: "Elevaciones laterales con series descendentes", nivel: "avanzado", grupo: "hombro", series: "3 rondas al fallo",
    descripcion: "Técnica de intensidad: al llegar al fallo bajas el peso y sigues sin descansar.",
    puntos: ["Sube los codos, no las manos", "Pequeña inclinación del torso al frente", "Baja el peso un 20–30% en cada cambio", "Mantén la técnica aunque te canses"],
  },
];
