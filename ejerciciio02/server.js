const http = require("http");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");

const PORT = 3000;

function renderView(viewName, data, res) {
  const filePath = path.join(__dirname, "views", viewName);
  fs.readFile(filePath, "utf8", (err, templateData) => {
    if (err) {
      res.statusCode = 500;
      res.end("Error interno del servidor");
      return;
    }
    const template = handlebars.compile(templateData);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(template(data));
  });
}

const server = http.createServer((req, res) => {

  if (req.url === "/") {
    // igual que antes, solo usa renderView en lugar del bloque largo
    renderView("home.hbs", {
      title: "Servidor con Handlebars 🚀",
      welcomeMessage: "Bienvenido al laboratorio de Node.js",
      day: new Date().toLocaleDateString("es-PE"),
      students: ["Ana", "Luis", "Pedro", "María"],
    }, res);

  // ✦ NUEVO: ruta /about
  } else if (req.url === "/about") {
    renderView("about.hbs", {
      title: "Acerca del curso",
      pageTitle: "Acerca del curso",
      course: "Desarrollo de Aplicaciones Web",
      teacher: "Prof. García",
      date: new Date().toLocaleDateString("es-PE"),
      cycle: "2025 - I",
    }, res);

  // ✦ NUEVO: ruta /students
  } else if (req.url === "/students") {
    const students = [
      { name: "Ana Torres",    grade: 18 },
      { name: "Luis Ríos",     grade: 12 },
      { name: "Pedro Gómez",   grade: 16 },
      { name: "María Salinas", grade: 9  },
      { name: "Carlos Vera",   grade: 15 },
      { name: "Lucía Paredes", grade: 19 },
    ].map((s, i) => ({
      index: i + 1,
      name: s.name,
      grade: s.grade,
      approved: s.grade > 15,  // ← el {{#if}} de la plantilla usa esto
    }));

    renderView("students.hbs", {
      title: "Lista de estudiantes",
      pageTitle: "Lista de estudiantes",
      totalStudents: students.length,
      students,
    }, res);

  } else {
    res.statusCode = 404;
    res.end("<h1>404 - Página no encontrada</h1>");
  }
});

server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});