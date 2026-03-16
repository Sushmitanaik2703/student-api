const fs = require('fs');
const path = require('path');
const url = require('url');
const { validateStudent } = require('../utils/validation');

const dataPath = path.join(__dirname, '..', 'students.json');

// Read students from JSON file
function getStudentsData() {
  const data = fs.readFileSync(dataPath);
  return JSON.parse(data);
}

// Save students to JSON file
function saveStudentsData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}


// GET ALL STUDENTS (with filtering + pagination)
function getStudents(req, res) {

  const students = getStudentsData();

  const parsedUrl = url.parse(req.url, true);
  const query = parsedUrl.query;

  let result = students;

  // Filtering by year
  if (query.year) {
    result = result.filter(s => s.year == query.year);
  }

  // Pagination
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || result.length;

  const start = (page - 1) * limit;
  const end = start + limit;

  result = result.slice(start, end);

  res.writeHead(200);

  res.end(JSON.stringify({
    success: true,
    data: result
  }));
}


// GET SINGLE STUDENT
function getStudent(req, res, id) {

  const students = getStudentsData();

  const student = students.find(s => s.id === id);

  if (!student) {

    res.writeHead(404);

    return res.end(JSON.stringify({
      success: false,
      message: "Student not found"
    }));

  }

  res.writeHead(200);

  res.end(JSON.stringify({
    success: true,
    data: student
  }));

}


// CREATE STUDENT
function createStudent(req, res) {

  let body = "";

  req.on("data", chunk => {
    body += chunk.toString();
  });

  req.on("end", () => {

    const student = JSON.parse(body);

    const error = validateStudent(student);

    if (error) {

      res.writeHead(400);

      return res.end(JSON.stringify({
        success: false,
        message: error
      }));

    }

    const students = getStudentsData();

    student.id = Date.now().toString();
    student.createdAt = new Date();
    student.updatedAt = new Date();

    students.push(student);

    saveStudentsData(students);

    res.writeHead(201);

    res.end(JSON.stringify({
      success: true,
      data: student
    }));

  });

}


// UPDATE STUDENT
function updateStudent(req, res, id) {

  let body = "";

  req.on("data", chunk => {
    body += chunk.toString();
  });

  req.on("end", () => {

    const updatedData = JSON.parse(body);

    const students = getStudentsData();

    const index = students.findIndex(s => s.id === id);

    if (index === -1) {

      res.writeHead(404);

      return res.end(JSON.stringify({
        success: false,
        message: "Student not found"
      }));

    }

    const error = validateStudent(updatedData);

    if (error) {

      res.writeHead(400);

      return res.end(JSON.stringify({
        success: false,
        message: error
      }));

    }

    students[index] = {
      id,
      ...updatedData,
      createdAt: students[index].createdAt,
      updatedAt: new Date()
    };

    saveStudentsData(students);

    res.writeHead(200);

    res.end(JSON.stringify({
      success: true,
      data: students[index]
    }));

  });

}


// DELETE STUDENT
function deleteStudent(req, res, id) {

  const students = getStudentsData();

  const index = students.findIndex(s => s.id === id);

  if (index === -1) {

    res.writeHead(404);

    return res.end(JSON.stringify({
      success: false,
      message: "Student not found"
    }));

  }

  students.splice(index, 1);

  saveStudentsData(students);

  res.writeHead(200);

  res.end(JSON.stringify({
    success: true,
    message: "Student deleted successfully"
  }));

}


module.exports = {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent
};