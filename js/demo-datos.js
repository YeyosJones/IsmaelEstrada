// =========================================================
// DATOS DE EJEMPLO DE LA VERSIÓN DEMO
// Así arranca la demo (y así vuelve a quedar con "Restablecer demo").
// Son datos inventados: no uses aquí información de personas reales.
// =========================================================
import { RECETAS_BASE } from "./recetas-base.js";
import { EJERCICIOS_BASE } from "./videos-base.js";

export const CUENTAS_DEMO = {
  coach: { email: "coach@demo.com", password: "demo1234" },
  asesorado: { email: "carlos@demo.com", password: "demo1234" },
};

const hoy = new Date();
const fecha = (dias) => {
  const d = new Date(hoy);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
};

const indicacionesBase = [
  { titulo: "Agua", texto: "3 a 4 litros al día, repartidos. Un poco más los días de entrenamiento." },
  { titulo: "Descanso", texto: "Mínimo 7 horas de sueño. Intenta dormir y despertar a la misma hora." },
  { titulo: "Cardio", texto: "2 a 3 sesiones de 25 minutos de caminata inclinada después de entrenar." },
  { titulo: "Reporte semanal", texto: "Cada lunes: peso en ayunas y fotos de frente, perfil y espalda." },
];

const planCarlos = {
  objetivo: "Volumen limpio",
  fase: "Semana 3 de 12",
  pesoInicial: "78 kg",
  inicio: fecha(-14),
  revision: fecha(7),
  nota: "Vas muy bien con la adherencia. Esta semana subimos un poco el carbohidrato del pre-entreno. No te saltes comidas y mándame tu peso el lunes en ayunas.",
  totales: { kcal: "2,850", prot: "190 g", carb: "360 g", grasa: "70 g" },
  comidas: [
    { etiqueta: "Comida 1", hora: "7:00 am", titulo: "Desayuno", idea: "hot cakes de avena y claras", destacada: false,
      alimentos: [
        { nombre: "Avena en hojuelas", cantidad: "80 g" },
        { nombre: "Claras de huevo", cantidad: "250 ml" },
        { nombre: "Huevo entero", cantidad: "2 pzas" },
        { nombre: "Plátano", cantidad: "1 pza" },
      ] },
    { etiqueta: "Comida 2", hora: "10:30 am", titulo: "Colación", idea: "", destacada: false,
      alimentos: [
        { nombre: "Yogur griego natural", cantidad: "200 g" },
        { nombre: "Nueces", cantidad: "20 g" },
        { nombre: "Fresas", cantidad: "1 taza" },
      ] },
    { etiqueta: "Comida 3", hora: "2:00 pm", titulo: "Comida", idea: "pollo al limón con arroz y brócoli", destacada: false,
      alimentos: [
        { nombre: "Pechuga de pollo (crudo)", cantidad: "200 g" },
        { nombre: "Arroz (crudo)", cantidad: "100 g" },
        { nombre: "Brócoli y verduras", cantidad: "Libre" },
        { nombre: "Aceite de oliva", cantidad: "1 cda" },
      ] },
    { etiqueta: "Pre-entreno", hora: "5:30 pm", titulo: "Antes de entrenar", idea: "", destacada: true,
      alimentos: [
        { nombre: "Pan integral", cantidad: "2 rebanadas" },
        { nombre: "Pechuga de pavo", cantidad: "100 g" },
        { nombre: "Mermelada light", cantidad: "1 cda" },
      ] },
    { etiqueta: "Post-entreno", hora: "8:00 pm", titulo: "Después de entrenar", idea: "licuado post-entreno", destacada: false,
      alimentos: [
        { nombre: "Proteína en polvo", cantidad: "1 scoop" },
        { nombre: "Plátano", cantidad: "1 pza" },
        { nombre: "Avena", cantidad: "40 g" },
      ] },
    { etiqueta: "Comida 6", hora: "9:30 pm", titulo: "Cena", idea: "salmón con papa y espárragos", destacada: false,
      alimentos: [
        { nombre: "Salmón o carne magra", cantidad: "170 g" },
        { nombre: "Papa", cantidad: "200 g" },
        { nombre: "Aguacate", cantidad: "50 g" },
        { nombre: "Ensalada verde", cantidad: "Libre" },
      ] },
  ],
  rutinaTitulo: "Semana 1–4",
  rutinaNota: "Lunes a viernes. Fin de semana: descanso activo (caminar 30–40 min). Calienta 10 minutos antes de cada sesión.",
  dias: [
    { dia: "Lunes", grupo: "Pecho y tríceps", ejercicios: [
      { nombre: "Press inclinado con mancuernas", series: "4 × 8–10", rir: "2", desc: "2 min" },
      { nombre: "Press plano en máquina", series: "3 × 10–12", rir: "1", desc: "2 min" },
      { nombre: "Aperturas en polea", series: "3 × 12–15", rir: "1", desc: "90 s" },
      { nombre: "Fondos asistidos", series: "3 × 10–12", rir: "1", desc: "90 s" },
      { nombre: "Extensión de tríceps en polea", series: "4 × 12–15", rir: "0–1", desc: "60 s" },
    ] },
    { dia: "Martes", grupo: "Espalda y bíceps", ejercicios: [
      { nombre: "Jalón al pecho agarre neutro", series: "4 × 8–10", rir: "2", desc: "2 min" },
      { nombre: "Remo con barra", series: "3 × 8–10", rir: "1–2", desc: "2 min" },
      { nombre: "Remo unilateral con mancuerna", series: "3 × 10–12", rir: "1", desc: "90 s" },
      { nombre: "Curl con barra Z", series: "3 × 10–12", rir: "1", desc: "60 s" },
      { nombre: "Curl martillo", series: "3 × 12", rir: "0–1", desc: "60 s" },
    ] },
    { dia: "Miércoles", grupo: "Pierna · cuádriceps", ejercicios: [
      { nombre: "Sentadilla hack", series: "4 × 8–10", rir: "2", desc: "2–3 min" },
      { nombre: "Prensa 45°", series: "3 × 10–12", rir: "1", desc: "2 min" },
      { nombre: "Zancadas caminando", series: "3 × 12 por pierna", rir: "1", desc: "90 s" },
      { nombre: "Extensión de cuádriceps", series: "3 × 12–15", rir: "0", desc: "60 s" },
      { nombre: "Pantorrilla de pie", series: "4 × 12–15", rir: "0–1", desc: "60 s" },
    ] },
    { dia: "Jueves", grupo: "Hombro", ejercicios: [
      { nombre: "Press militar con mancuernas", series: "4 × 8–10", rir: "2", desc: "2 min" },
      { nombre: "Elevaciones laterales", series: "4 × 12–15", rir: "0–1", desc: "60 s" },
      { nombre: "Pájaros en máquina", series: "3 × 15", rir: "1", desc: "60 s" },
      { nombre: "Face pull", series: "3 × 15", rir: "1", desc: "60 s" },
    ] },
    { dia: "Viernes", grupo: "Pierna · femoral y glúteo", ejercicios: [
      { nombre: "Peso muerto rumano", series: "4 × 8–10", rir: "2", desc: "2–3 min" },
      { nombre: "Curl femoral acostado", series: "4 × 10–12", rir: "0–1", desc: "90 s" },
      { nombre: "Hip thrust", series: "3 × 10–12", rir: "1", desc: "2 min" },
      { nombre: "Pantorrilla sentado", series: "4 × 15", rir: "0–1", desc: "60 s" },
    ] },
  ],
  indicaciones: indicacionesBase,
  seguimiento: [
    { fecha: fecha(-14), peso: "78.0 kg", cintura: "82 cm", comentario: "Inicio del plan." },
    { fecha: fecha(-7), peso: "78.6 kg", cintura: "82 cm", comentario: "Buena adherencia, subimos 100 kcal." },
    { fecha: fecha(0), peso: "79.1 kg", cintura: "82.5 cm", comentario: "Subida controlada. Seguimos igual." },
  ],
};

const planAna = {
  objetivo: "Definición",
  fase: "Semana 6 de 10",
  pesoInicial: "64 kg",
  inicio: fecha(-35),
  revision: fecha(3),
  nota: "Excelente avance. Mantén el cardio en ayunas y cuida el sodio el fin de semana.",
  totales: { kcal: "1,650", prot: "140 g", carb: "150 g", grasa: "50 g" },
  comidas: [
    { etiqueta: "Comida 1", hora: "7:30 am", titulo: "Desayuno", idea: "omelette de claras con espinaca y panela", destacada: false,
      alimentos: [
        { nombre: "Claras de huevo", cantidad: "250 ml" },
        { nombre: "Espinaca", cantidad: "1 taza" },
        { nombre: "Queso panela", cantidad: "40 g" },
        { nombre: "Tortillas de maíz", cantidad: "2 pzas" },
      ] },
    { etiqueta: "Comida 2", hora: "11:00 am", titulo: "Colación", idea: "", destacada: false,
      alimentos: [
        { nombre: "Manzana", cantidad: "1 pza" },
        { nombre: "Almendras", cantidad: "15 g" },
      ] },
    { etiqueta: "Comida 3", hora: "2:30 pm", titulo: "Comida", idea: "bowl de atún, arroz y aguacate", destacada: false,
      alimentos: [
        { nombre: "Atún en agua", cantidad: "1 lata" },
        { nombre: "Arroz cocido", cantidad: "120 g" },
        { nombre: "Aguacate", cantidad: "40 g" },
        { nombre: "Verduras", cantidad: "Libre" },
      ] },
    { etiqueta: "Pre-entreno", hora: "6:00 pm", titulo: "Antes de entrenar", idea: "", destacada: true,
      alimentos: [
        { nombre: "Galletas de arroz", cantidad: "2 pzas" },
        { nombre: "Proteína en polvo", cantidad: "1 scoop" },
      ] },
    { etiqueta: "Comida 5", hora: "9:00 pm", titulo: "Cena", idea: "tinga de pollo fit en lechuga", destacada: false,
      alimentos: [
        { nombre: "Pechuga de pollo (crudo)", cantidad: "150 g" },
        { nombre: "Ensalada verde", cantidad: "Libre" },
        { nombre: "Aceite de oliva", cantidad: "1 cdita" },
      ] },
  ],
  rutinaTitulo: "Fase de definición",
  rutinaNota: "4 días de pesas + cardio. Descansos cortos para mantener el ritmo.",
  dias: [
    { dia: "Lunes", grupo: "Pierna completa", ejercicios: [
      { nombre: "Sentadilla goblet", series: "4 × 12", rir: "2", desc: "90 s" },
      { nombre: "Hip thrust", series: "4 × 12", rir: "1", desc: "90 s" },
      { nombre: "Curl femoral sentado", series: "3 × 15", rir: "1", desc: "60 s" },
      { nombre: "Abducción en máquina", series: "3 × 20", rir: "0–1", desc: "45 s" },
    ] },
    { dia: "Martes", grupo: "Torso", ejercicios: [
      { nombre: "Jalón al pecho", series: "4 × 12", rir: "2", desc: "90 s" },
      { nombre: "Press inclinado con mancuernas", series: "3 × 12", rir: "2", desc: "90 s" },
      { nombre: "Elevaciones laterales", series: "3 × 15", rir: "1", desc: "60 s" },
    ] },
    { dia: "Jueves", grupo: "Glúteo y femoral", ejercicios: [
      { nombre: "Peso muerto rumano", series: "4 × 10", rir: "2", desc: "2 min" },
      { nombre: "Zancada búlgara", series: "3 × 10 por pierna", rir: "1", desc: "90 s" },
      { nombre: "Patada de glúteo en polea", series: "3 × 15", rir: "0–1", desc: "45 s" },
    ] },
    { dia: "Viernes", grupo: "Brazo y abdomen", ejercicios: [
      { nombre: "Curl alterno con mancuernas", series: "3 × 12", rir: "1", desc: "60 s" },
      { nombre: "Extensión de tríceps con cuerda", series: "3 × 15", rir: "1", desc: "60 s" },
      { nombre: "Plancha", series: "3 × 45 s", rir: "-", desc: "45 s" },
    ] },
  ],
  indicaciones: indicacionesBase,
  seguimiento: [
    { fecha: fecha(-35), peso: "64.0 kg", cintura: "74 cm", comentario: "Inicio de definición." },
    { fecha: fecha(-21), peso: "62.8 kg", cintura: "72 cm", comentario: "Muy buen ritmo." },
    { fecha: fecha(-7), peso: "61.9 kg", cintura: "70.5 cm", comentario: "Agregamos un día de cardio." },
  ],
};

export function datosIniciales() {
  return {
    siguienteId: 4,
    usuarios: [
      { id: "1", nombre: "Ismael Estrada", email: CUENTAS_DEMO.coach.email, password: CUENTAS_DEMO.coach.password, rol: "coach" },
      { id: "2", nombre: "Carlos Ramírez", email: CUENTAS_DEMO.asesorado.email, password: CUENTAS_DEMO.asesorado.password, rol: "asesorado" },
      { id: "3", nombre: "Ana López", email: "ana@demo.com", password: "demo1234", rol: "asesorado" },
    ],
    planes: {
      2: structuredClone(planCarlos),
      3: structuredClone(planAna),
    },
    recetas: RECETAS_BASE.map((r, i) => ({ ...structuredClone(r), id: String(i + 1), imagen: "" })),
    siguienteReceta: RECETAS_BASE.length + 1,
    ...videosIniciales(),
  };
}

// Duraciones de los videos de ejemplo (en la demo no hay videos reales:
// se muestran miniaturas y un reproductor de ejemplo)
const DURACIONES = ["0:42", "0:38", "0:51", "0:35", "0:29", "1:04", "0:48", "1:12", "0:56", "0:44", "1:18", "0:58", "1:06", "1:09", "0:53"];
export const videoDemo = (i) => `demo:${DURACIONES[i % DURACIONES.length]}`;

export function videosIniciales() {
  return {
    videos: EJERCICIOS_BASE.map((x, i) => ({ ...structuredClone(x), id: String(i + 1), video: videoDemo(i) })),
    siguienteVideo: EJERCICIOS_BASE.length + 1,
    videosDemo: true,
  };
}
