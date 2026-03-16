const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent
} = require('../controllers/studentController');
module.exports = (req, res) => {

  const url = req.url;
  const method = req.method;

  // GET all students
  if (url === "/students" && method === "GET") {
    getStudents(req, res);
  }

  // GET single student
  else if (url.match(/\/students\/([0-9]+)/) && method === "GET") {
    const id = url.split('/')[2];
    getStudent(req, res, id);
  }

  // CREATE student
  else if (url === "/students" && method === "POST") {
    createStudent(req, res);
  }

  // UPDATE student
  else if (url.match(/\/students\/([0-9]+)/) && method === "PUT") {
    const id = url.split('/')[2];
    updateStudent(req, res, id);
  }

  // DELETE student
  else if (url.match(/\/students\/([0-9]+)/) && method === "DELETE") {
    const id = url.split('/')[2];
    deleteStudent(req, res, id);
  }

  // Invalid route
  else {
    res.writeHead(404);
    res.end(JSON.stringify({
      success: false,
      message: "Route Not Found"
    }));
  }

};