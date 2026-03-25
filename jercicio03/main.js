const http = require("http");
const repo = require("./repository/studentsRepository");

const PORT = 4000;

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => resolve(JSON.parse(body)));
  });
}

function validate(student) {
  const errors = [];
  if (!student.name)   errors.push("name es obligatorio");
  if (!student.email)  errors.push("email es obligatorio");
  if (!student.course) errors.push("course es obligatorio");
  if (!student.phone)  errors.push("phone es obligatorio");
  return errors;
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const { method, url } = req;

  if (url === "/students" && method === "GET") {
    res.statusCode = 200;
    res.end(JSON.stringify(repo.getAll()));
  }

  else if (url.startsWith("/students/") && method === "GET") {
    const id = parseInt(url.split("/")[2]);
    const student = repo.getById(id);
    if (student) {
      res.statusCode = 200;
      res.end(JSON.stringify(student));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
    }
  }

  else if (url === "/students" && method === "POST") {
    const body = await readBody(req);

    const errors = validate(body);
    if (errors.length > 0) {
      res.statusCode = 400;
      res.end(JSON.stringify({ errors }));
      return;
    }

    const newStudent = repo.create(body);
    res.statusCode = 201;
    res.end(JSON.stringify(newStudent));
  }

  else if (url.startsWith("/students/") && method === "PUT") {
    const id = parseInt(url.split("/")[2]);
    const body = await readBody(req);
    const updated = repo.update(id, body);
    if (updated) {
      res.statusCode = 200;
      res.end(JSON.stringify(updated));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
    }
  }

  else if (url.startsWith("/students/") && method === "DELETE") {
    const id = parseInt(url.split("/")[2]);
    const deleted = repo.remove(id);
    if (deleted) {
      res.statusCode = 200;
      res.end(JSON.stringify(deleted));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
    }
  }

  else if (url === "/ListByStatus" && method === "POST") {
    const body = await readBody(req);
    if (!body.status) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: "status es obligatorio" }));
      return;
    }
    const result = repo.getByStatus(body.status);
    res.statusCode = 200;
    res.end(JSON.stringify(result));
  }

  else if (url === "/ListByGrade" && method === "POST") {
    const body = await readBody(req);
    if (body.minGpa === undefined) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: "minGpa es obligatorio" }));
      return;
    }
    const result = repo.getByGrade(body.minGpa);
    res.statusCode = 200;
    res.end(JSON.stringify(result));
  }

  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: "Ruta no encontrada" }));
  }
});

server.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});