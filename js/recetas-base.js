// Recetas de ejemplo. Se pueden cargar a MySQL con un clic
// desde el panel del coach (pestaña Recetario).
export const CATEGORIAS = {
  desayuno: "Desayuno",
  comida: "Comida",
  cena: "Cena",
  snack: "Snack / Pre-post",
};

export const RECETAS_BASE = [
  {
    nombre: "Avena proteica con plátano", categoria: "desayuno", etiqueta: "Desayuno", tiempo: "10 min",
    imagen: "img/recetas/avena-proteica.jpg", kcal: "520", prot: "38", carb: "68", grasa: "11",
    ingredientes: ["60 g de avena en hojuelas", "1 scoop (30 g) de proteína de vainilla", "1 plátano mediano", "250 ml de leche light o bebida de almendra", "10 g de crema de cacahuate", "Canela al gusto"],
    pasos: ["Cocina la avena con la leche a fuego medio 4–5 minutos, moviendo.", "Retira del fuego, deja entibiar 1 minuto y mezcla la proteína para que no se grumee.", "Sirve con el plátano en rodajas, la crema de cacahuate y canela."],
  },
  {
    nombre: "Hot cakes de avena y claras", categoria: "desayuno", etiqueta: "Desayuno", tiempo: "15 min",
    imagen: "img/recetas/hotcakes.jpg", kcal: "430", prot: "36", carb: "55", grasa: "7",
    ingredientes: ["200 ml de claras de huevo", "50 g de avena molida", "1 huevo entero", "½ cdita de polvo para hornear", "100 g de frutos rojos", "Vainilla y canela"],
    pasos: ["Licúa claras, huevo, avena, polvo para hornear, vainilla y canela.", "Cocina porciones en sartén antiadherente a fuego bajo, 2 minutos por lado.", "Sirve con los frutos rojos encima."],
  },
  {
    nombre: "Omelette de claras con espinaca y panela", categoria: "desayuno", etiqueta: "Desayuno", tiempo: "10 min",
    imagen: "img/recetas/omelette.jpg", kcal: "380", prot: "40", carb: "30", grasa: "10",
    ingredientes: ["250 ml de claras de huevo", "1 taza de espinaca", "50 g de queso panela en cubos", "¼ de cebolla y 1 jitomate picados", "2 tortillas de maíz"],
    pasos: ["Saltea la cebolla, el jitomate y la espinaca con aceite en spray.", "Agrega las claras, tapa y cocina a fuego bajo 3–4 minutos.", "Añade la panela, dobla el omelette y acompaña con las tortillas."],
  },
  {
    nombre: "Chilaquiles fit horneados", categoria: "desayuno", etiqueta: "Desayuno", tiempo: "20 min",
    imagen: "img/recetas/chilaquiles.jpg", kcal: "470", prot: "35", carb: "48", grasa: "14",
    ingredientes: ["3 tortillas de maíz en triángulos", "1 taza de salsa verde casera", "100 g de pechuga de pollo deshebrada", "1 huevo estrellado", "Cebolla, cilantro y 1 cda de crema light"],
    pasos: ["Hornea los triángulos de tortilla a 200 °C por 10–12 minutos hasta que estén crujientes.", "Calienta la salsa con el pollo y agrega los totopos un minuto antes de servir.", "Sirve con el huevo, cebolla, cilantro y la crema."],
  },
  {
    nombre: "Pollo al limón con arroz y brócoli", categoria: "comida", etiqueta: "Comida", tiempo: "30 min",
    imagen: "img/recetas/pollo-arroz.jpg", kcal: "560", prot: "50", carb: "62", grasa: "11",
    ingredientes: ["180 g de pechuga de pollo (peso crudo)", "70 g de arroz blanco (peso crudo)", "150 g de brócoli", "1 limón (jugo y ralladura)", "1 cdita de aceite de oliva", "Ajo en polvo, pimienta y sal"],
    pasos: ["Marina el pollo con limón, ajo, pimienta y sal por 15 minutos.", "Cuece el arroz y el brócoli al vapor.", "Dora el pollo en el aceite 5–6 minutos por lado y sirve todo junto."],
  },
  {
    nombre: "Carne asada con frijoles y nopales", categoria: "comida", etiqueta: "Comida", tiempo: "25 min",
    imagen: "img/recetas/carne-asada.jpg", kcal: "590", prot: "48", carb: "50", grasa: "20",
    ingredientes: ["170 g de bistec de res magro", "120 g de frijoles de la olla", "2 tortillas de maíz", "2 nopales", "Pico de gallo al gusto"],
    pasos: ["Sazona la carne con sal, pimienta y limón; ásala a fuego alto.", "Asa los nopales en la misma plancha.", "Sirve con los frijoles, las tortillas y el pico de gallo."],
  },
  {
    nombre: "Bowl de atún, arroz y aguacate", categoria: "comida", etiqueta: "Comida", tiempo: "15 min",
    imagen: "img/recetas/bowl-atun.jpg", kcal: "540", prot: "42", carb: "58", grasa: "15",
    ingredientes: ["1 lata de atún en agua (140 g escurrido)", "150 g de arroz cocido", "50 g de aguacate", "Pepino, zanahoria y elote", "Salsa de soya baja en sodio y limón"],
    pasos: ["Coloca el arroz como base del bowl.", "Acomoda el atún, las verduras en cubos y el aguacate.", "Aliña con soya y limón."],
  },
  {
    nombre: "Pasta integral con pollo y jitomate", categoria: "comida", etiqueta: "Comida", tiempo: "25 min",
    imagen: "img/recetas/pasta-pollo.jpg", kcal: "580", prot: "46", carb: "70", grasa: "12",
    ingredientes: ["80 g de pasta integral (peso crudo)", "150 g de pechuga de pollo en cubos", "1 taza de salsa de jitomate natural", "Ajo, albahaca y orégano", "15 g de queso parmesano"],
    pasos: ["Cuece la pasta al dente.", "Dora el pollo con ajo, agrega la salsa y las hierbas; cocina 8 minutos.", "Mezcla con la pasta y termina con el parmesano."],
  },
  {
    nombre: "Tinga de pollo fit en lechuga", categoria: "cena", etiqueta: "Cena", tiempo: "20 min",
    imagen: "img/recetas/tinga.jpg", kcal: "360", prot: "42", carb: "18", grasa: "12",
    ingredientes: ["160 g de pechuga de pollo cocida y deshebrada", "2 jitomates y ½ cebolla en tiras", "1 chile chipotle en adobo", "40 g de aguacate", "Hojas de lechuga romana"],
    pasos: ["Licúa los jitomates con el chipotle.", "Acitrona la cebolla con aceite en spray, agrega la salsa y el pollo y cocina 8 minutos.", "Sirve en hojas de lechuga con el aguacate."],
  },
  {
    nombre: "Salmón con papa y espárragos", categoria: "cena", etiqueta: "Cena", tiempo: "35 min",
    imagen: "img/recetas/salmon.jpg", kcal: "510", prot: "38", carb: "35", grasa: "24",
    ingredientes: ["150 g de filete de salmón", "180 g de papa cambray", "150 g de espárragos", "Limón, eneldo, sal y pimienta"],
    pasos: ["Hornea las papas partidas a 200 °C por 20 minutos.", "Agrega el salmón sazonado y los espárragos a la charola y hornea 12 minutos más.", "Termina con limón y eneldo."],
  },
  {
    nombre: "Fajitas de res con pimientos", categoria: "cena", etiqueta: "Cena", tiempo: "20 min",
    imagen: "img/recetas/fajitas.jpg", kcal: "450", prot: "40", carb: "30", grasa: "18",
    ingredientes: ["160 g de res en tiras (sirloin o bola)", "1 pimiento rojo y 1 verde en tiras", "½ cebolla en tiras", "2 tortillas de maíz", "Comino, ajo y limón"],
    pasos: ["Sazona la carne con comino, ajo, sal y limón.", "Saltea a fuego alto la carne 3 minutos y retírala.", "En la misma sartén saltea las verduras, regresa la carne y sirve con las tortillas."],
  },
  {
    nombre: "Ceviche de pescado", categoria: "cena", etiqueta: "Cena ligera", tiempo: "20 min + reposo",
    imagen: "img/recetas/ceviche.jpg", kcal: "320", prot: "36", carb: "22", grasa: "9",
    ingredientes: ["180 g de filete de pescado blanco en cubos", "Jugo de 5 limones", "Jitomate, cebolla morada, pepino y cilantro picados", "30 g de aguacate", "3 tostadas horneadas"],
    pasos: ["Cubre el pescado con el jugo de limón y refrigera 20–30 minutos.", "Escurre y mezcla con las verduras, sal y pimienta.", "Sirve con el aguacate sobre las tostadas."],
  },
  {
    nombre: "Licuado post-entreno", categoria: "snack", etiqueta: "Post-entreno", tiempo: "5 min",
    imagen: "img/recetas/licuado.jpg", kcal: "390", prot: "32", carb: "60", grasa: "3",
    ingredientes: ["1 scoop (30 g) de proteína", "1 plátano", "40 g de avena", "300 ml de agua o leche light", "Hielo"],
    pasos: ["Licúa todo durante 30 segundos.", "Tómalo dentro de la primera hora después de entrenar."],
  },
  {
    nombre: "Bowl de yogur griego y nueces", categoria: "snack", etiqueta: "Snack", tiempo: "5 min",
    imagen: "img/recetas/yogur.jpg", kcal: "310", prot: "24", carb: "26", grasa: "12",
    ingredientes: ["200 g de yogur griego natural sin azúcar", "80 g de fresas", "15 g de nueces", "1 cdita de miel"],
    pasos: ["Sirve el yogur y coloca encima la fruta picada, las nueces y la miel."],
  },
  {
    nombre: "Barritas de avena y proteína", categoria: "snack", etiqueta: "Pre-entreno", tiempo: "15 min + refrigerar",
    imagen: "img/recetas/barritas.jpg", kcal: "210", prot: "15", carb: "24", grasa: "6",
    ingredientes: ["Rinde 8 barritas:", "200 g de avena", "4 scoops (120 g) de proteína", "60 g de crema de cacahuate", "2 cdas de miel", "Leche light la necesaria para integrar"],
    pasos: ["Mezcla todos los ingredientes hasta formar una masa firme.", "Extiende en un molde con papel encerado y aplana.", "Refrigera 2 horas y corta en 8 barritas."],
  },
  {
    nombre: "Mousse de chocolate proteico", categoria: "snack", etiqueta: "Snack", tiempo: "5 min",
    imagen: "img/recetas/mousse.jpg", kcal: "250", prot: "32", carb: "18", grasa: "5",
    ingredientes: ["200 g de yogur griego natural", "½ scoop de proteína de chocolate", "1 cdita de cacao en polvo", "Endulzante al gusto"],
    pasos: ["Bate todo hasta que quede cremoso.", "Refrigera 15 minutos antes de comer."],
  },
];
