console.log("=== SISTEMA DE GESTIÓN DE BIBLIOTECA ===\n");

// Base de datos de libros
const libros = [
  { id: 1, titulo: "JavaScript: The Good Parts", autor: "Douglas Crockford", genero: "Programación", disponible: true, rutUsuario: null },
  { id: 2, titulo: "Clean Code", autor: "Robert C. Martin", genero: "Programación", disponible: false, rutUsuario: null },
  { id: 3, titulo: "The Pragmatic Programmer", autor: "Andrew Hunt", genero: "Programación", disponible: true, rutUsuario: null },
  { id: 4, titulo: "1984", autor: "George Orwell", genero: "Ficción", disponible: true, rutUsuario: null },
  { id: 5, titulo: "To Kill a Mockingbird", autor: "Harper Lee", genero: "Ficción", disponible: false, rutUsuario: null }
];

const historialPrestamos = [];

const usuarios = [
  { rut: '11111111-1', nombre: 'Juana Pérez'},
  { rut: '22222222-2', nombre: 'Carla Gon´zalez'},
  { rut: '33333333-3', nombre: 'Pedro García'},
  { rut: '44444444-4', nombre: 'Hugo Pérez'},
]

const multaRetraso = 1000;

// Sistema de gestión
const biblioteca = {
  // Obtener libros disponibles
  obtenerDisponibles() {
    return libros.filter(libro => libro.disponible);
  },

  // Buscar libros por título o autor
  buscar(criterio, disponible = null) {
    const termino = criterio.toLowerCase();
    return libros.filter(libro =>
    {
      let condicion = (libro.titulo.toLowerCase().includes(termino) ||
      libro.autor.toLowerCase().includes(termino) ||
      libro.genero.toLowerCase().includes(termino)) //<-- Se agregó el género
      if(disponible !== null && (typeof disponible) === "boolean"){ //<-- Sólo si se recibe el parámetro "disponible" se agrega al criterio de filtro
          condicion = condicion && libro.disponible === disponible  //disponible es un criterio obligatorio
        }
        return condicion;
      }  
    );
  },

  // Prestar libro
  prestar(idLibro, rutUsuario) {
    const usuario = usuarios.find(u => u.rut === rutUsuario);
    
    const libro = libros.find(l => l.id === idLibro);
    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
    if (!libro.disponible || libro.rutUsuario !== null) return { exito: false, mensaje: "Libro no disponible" };
    
    //Se regístra en el historial de prestamos
    historialPrestamos.push({ libro, fecha: new Date(), accion: 'prestamo', rutUsuario});
    
    libro.disponible = false;
    libro.rutUsuario = usuario.rut;
    return { exito: true, mensaje: `Libro "${libro.titulo}" prestado exitosamente a ${usuario.nombre}` };
  },

  // Devolver libro
  devolver(idLibro, rutUsuario, retraso = false) {
    const usuario = usuarios.find(u => u.rut === rutUsuario);
    const libro = libros.find(l => l.id === idLibro);
    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
    if (libro.disponible  && libro.rutUsuario !== usuario.rut) return { exito: false, mensaje: `El libro "${libro.titulo}" no ha sido prestado a ${usuario.nombre}` };
    if (libro.disponible  && libro.rutUsuario === null) return { exito: false, mensaje: `Este libro "${libro.titulo}" ya está disponible` };

    //Se regístra en el historial de prestamos
    historialPrestamos.push({ libro, fecha: new Date(), accion: 'devolución', rutUsuario, retraso});

    libro.disponible = true;
    libro.rutUsuario = null;
    return { exito: true, mensaje: `Libro "${libro.titulo}" devuelto exitosamente por ${usuario.nombre}` };
  },

  // Estadísticas
  obtenerEstadisticas() {
    const total = libros.length;
    const disponibles = libros.filter(l => l.disponible).length;
    const prestados = total - disponibles;

    // Agrupar por género usando reduce
    const porGenero = libros.reduce((acc, libro) => {
      acc[libro.genero] = (acc[libro.genero] || 0) + 1;
      return acc;
    }, {});

    return { total, disponibles, prestados, porGenero };
  }
};

// Demostraciones prácticas
console.log("📚 LIBROS DISPONIBLES:");
biblioteca.obtenerDisponibles().forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\n🔍 BÚSQUEDA 'JavaScript':");
console.log("\nBuscando libros con 'JavaScript' en el título, autor o género estén disponibles o no:")
biblioteca.buscar("JavaScript").forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\nBuscando libros con 'ficción' en el título, autor o género que estén disponibles:")
biblioteca.buscar("ficción", true).forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\nBuscando libros con 'Harper' en el título, autor o género que NO estén disponibles:")
biblioteca.buscar("Harper", false).forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});



console.log("\n📊 ESTADÍSTICAS:");
const stats = biblioteca.obtenerEstadisticas();
console.log(`Total de libros: ${stats.total}`);
console.log(`Disponibles: ${stats.disponibles}`);
console.log(`Prestados: ${stats.prestados}`);
console.log("Por género:", stats.porGenero);

console.log("\n📖 OPERACIONES DE PRÉSTAMO:");
console.log(biblioteca.prestar(1, '11111111-1').mensaje);
console.log(biblioteca.prestar(1, '22222222-2').mensaje); // Intento fallido
console.log(biblioteca.devolver(1, '11111111-1', true).mensaje); //Devolución con retraso
console.log(biblioteca.prestar(1, '33333333-3').mensaje);
console.log(biblioteca.devolver(1, '44444444-4').mensaje); // Intento fallido el usuario no es quién solicitó el libro
console.log(biblioteca.devolver(1, '33333333-3', true).mensaje);  //Devolución con retraso
console.log(biblioteca.prestar(3, '33333333-3').mensaje);
console.log(biblioteca.prestar(2, '11111111-1').mensaje);
console.log(biblioteca.devolver(2, '11111111-1', true).mensaje);
console.log(biblioteca.devolver(3, '33333333-3', true).mensaje);


console.log("\n=== DEMOSTRACIÓN DE DESTRUCTURING ===\n");

// Función que usa destructuring extensivamente
function procesarPrestamo({ id, titulo, autor, disponible }, rutUsuario) {
  if (!disponible) {
    return `❌ "${titulo}" no está disponible`;
  }

  const resultado = biblioteca.prestar(id, rutUsuario);
  return resultado.exito ? `✅ ${resultado.mensaje}` : `❌ ${resultado.mensaje}`;
}

// Procesar múltiples libros con destructuring
const librosParaProcesar = [
  { id: 1, titulo: "JavaScript: The Good Parts", autor: "Douglas Crockford", disponible: true, rutUsuario: null },
  { id: 4, titulo: "1984", autor: "George Orwell", disponible: true, rutUsuario: null}
];

librosParaProcesar.forEach(libro => {
  console.log(procesarPrestamo(libro, '33333333-3'));
});

// Destructuring en bucles
console.log("\n📋 LISTADO DE LIBROS CON DESTRUCTURING:");
for (const { titulo, autor, genero, disponible } of libros) {
  const estado = disponible ? "✅ Disponible" : "❌ Prestado";
  console.log(`${titulo} - ${autor} (${genero}) ${estado}`);
}

// Estadísticas avanzadas usando métodos modernos
console.log("\n🎯 ANÁLISIS AVANZADO:");
const librosPorGenero = libros.reduce((acc, { genero, disponible }) => {
  if (!acc[genero]) acc[genero] = { total: 0, disponibles: 0 };
  acc[genero].total++;
  if (disponible) acc[genero].disponibles++;
  return acc;
}, {});

Object.entries(librosPorGenero).forEach(([genero, stats]) => {
  console.log(`${genero}: ${stats.disponibles}/${stats.total} disponibles`);
});


function multasPorUsuario(){
  const multas = [];
  usuarios.forEach(usuario => {
    const prestamosUsuario = historialPrestamos.filter(prestamo => prestamo.rutUsuario === usuario.rut && prestamo.accion === 'devolución' && prestamo.retraso);
    if(prestamosUsuario.length > 0){
      multas.push({usuario: {rut: usuario.rut, nombre: usuario.nombre}, retrasos: prestamosUsuario.length, monto: prestamosUsuario.length * multaRetraso});
    }
  })
  return multas;
}

//Calculo de multas por retraso por usuario
console.log("\nResumen de multas:");
const multasUsuario = multasPorUsuario();
multasUsuario.forEach(multa => {
  console.log('rut', multa.usuario.rut, 'nombre', multa.usuario.nombre, 'retrasos', multa.retrasos, 'monto', multa.monto);
});

// Calculo del total de multas
console.log("\nResumen de multas por usuario:");
const totalMultas = multasUsuario.reduce((acc, multa) => acc + multa.monto, 0);
console.log(`Total de multas: $${totalMultas}`);

// Reportes de popularidad de libros
function librosMasPrestados() {
  const prestamosPorLibro = libros.map(libro => {
    const prestamosLibro = historialPrestamos.filter(prestamo => prestamo.libro.id === libro.id && prestamo.accion === 'prestamo');
    return { libro, prestamos: prestamosLibro.length };
  }); 
  prestamosPorLibro.sort((a, b) => b.prestamos - a.prestamos);
  return prestamosPorLibro.slice(0, 3);
}

const librosMasPrestadosResult = librosMasPrestados();
console.log("\nReporte de libros más prestados:");
librosMasPrestadosResult.forEach(({ libro, prestamos }) => {
  console.log(`"${libro.titulo}" - ${prestamos} prestamos`);
});