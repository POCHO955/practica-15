import readline from "readline";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(q) {
  return new Promise(resolve => rl.question(q, ans => resolve(ans.trim())));
}

let catalogo = [];

// Validaciones
function esAnoValido(a) {
  const n = Number(a);
  return Number.isInteger(n) && n > 0 && n <= new Date().getFullYear();
}

// Operaciones
async function agregarLibro() {
  let titulo = await question('Título: ');
  if (!titulo) {
    console.log('El título no puede estar vacío.');
    return;
  }
  let autor = await question('Autor: ');
  let ano = await question('Año (ej. 2020): ');
  if (!esAnoValido(ano)) {
    console.log('Año inválido.');
    return;
  }
  let genero = await question('Género: ');
  catalogo.push({
    titulo,
    autor,
    ano: Number(ano),
    genero: genero || 'No especificado'
  });
  console.log('Libro agregado correctamente.\n');
}

async function buscarLibros() {
  let opt = await question('Buscar por (1) Título o (2) Autor ? ');
  let termino = await question('Ingrese término de búsqueda: ');
  termino = termino.toLowerCase();
  const encontrados = catalogo.filter(b => {
    if (opt === '1') return b.titulo.toLowerCase().includes(termino);
    if (opt === '2') return b.autor.toLowerCase().includes(termino);
    return b.titulo.toLowerCase().includes(termino) || b.autor.toLowerCase().includes(termino);
  });
  if (encontrados.length === 0) console.log('No se encontraron libros.');
  else {
    console.log(`Se encontraron ${encontrados.length}:`);
    encontrados.forEach((b, i) => console.log(`${i+1}. ${b.titulo} - ${b.autor} (${b.ano}) [${b.genero}]`));
  }
  console.log('');
}

async function listarLibros() {
  let filtro = await question('¿Filtrar por género? (dejar vacío para listar todos): ');
  let lista = catalogo;
  if (filtro) {
    const f = filtro.toLowerCase();
    lista = catalogo.filter(b => b.genero.toLowerCase() === f);
  }
  if (lista.length === 0) console.log('No hay libros para mostrar.');
  else {
    console.log('Listado de libros:');
    lista.forEach((b, i) => console.log(`${i+1}. ${b.titulo} - ${b.autor} (${b.ano}) [${b.genero}]`));
  }
  console.log('');
}

async function eliminarLibro() {
  let titulo = await question('Ingrese el título exacto del libro a eliminar: ');
  const idx = catalogo.findIndex(b => b.titulo.toLowerCase() === titulo.toLowerCase());
  if (idx === -1) {
    console.log('No se encontró el libro.');
  } else {
    const eliminado = catalogo.splice(idx,1)[0];
    console.log(`Eliminado: ${eliminado.titulo} - ${eliminado.autor}`);
  }
  console.log('');
}

function estadisticas() {
  if (catalogo.length === 0) {
    console.log('No hay libros en el catálogo.\n');
    return;
  }
  const total = catalogo.length;
  const ordenados = [...catalogo].sort((a,b) => a.ano - b.ano);
  const masAntiguo = ordenados[0];
  const masReciente = ordenados[ordenados.length - 1];
  const generos = [...new Set(catalogo.map(b => b.genero))];
  console.log(`Total de libros: ${total}`);
  console.log(`Libro más antiguo: ${masAntiguo.titulo} (${masAntiguo.ano})`);
  console.log(`Libro más reciente: ${masReciente.titulo} (${masReciente.ano})`);
  console.log(`Géneros disponibles: ${generos.join(', ')}`);
  console.log('');
}

// Menú interactivo 
async function menu() {
  console.log('--- Gestor de Biblioteca Personal ---');
  let salir = false;
  do {
    console.log(`\nMenú:
1) Agregar libro
2) Buscar libros
3) Listar libros
4) Eliminar libro
5) Estadísticas
6) Salir`);
    let opt = await question('Opción: ');
    switch(opt) {
      case '1': await agregarLibro(); break;
      case '2': await buscarLibros(); break;
      case '3': await listarLibros(); break;
      case '4': await eliminarLibro(); break;
      case '5': estadisticas(); break;
      case '6': salir = true; break;
      default: console.log('Opción inválida.');
    }
  } while(!salir);
  rl.close();
}

menu();