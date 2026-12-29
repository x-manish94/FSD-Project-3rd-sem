const mongoose = require("mongoose");
const Student = require("../models/Student");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function handleDuplicateError(error, res) {
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || "field";
    const value = error.keyValue?.[field] || "";
    res.status(400).json({
      message: `Duplicate ${field}: '${value}' is already registered.`,
    });
    return true;
  }
  return false;
}

// GET /api/students?search=&course=
const getStudents = async (req, res) => {
  try {
    const filter = {};

    if (req.query.course && req.query.course !== "All") {
      filter.course = req.query.course.trim();
    }

    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      filter.$or = [{ name: regex }, { email: regex }, { rollNumber: regex }, { section: regex }];
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    const allCourses = await Student.distinct("course");

    res.status(200).json({
      count: students.length,
      courses: allCourses.sort(),
      students,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/:id
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: `Invalid student ID: '${id}'` });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/students
const createStudent = async (req, res) => {
  try {
    const { rollNumber, name, email, age, course, section, enrollmentDate } = req.body;

    const student = await Student.create({
      rollNumber,
      name,
      email,
      age: Number(age),
      course,
      section,
      ...(enrollmentDate && { enrollmentDate }),
    });

    res.status(201).json(student);
  } catch (error) {
    if (handleDuplicateError(error, res)) return;
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/students/:id
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: `Invalid student ID: '${id}'` });
    }

    const allowed = ["rollNumber", "name", "email", "age", "course", "section", "enrollmentDate"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = key === "age" ? Number(req.body[key]) : req.body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide at least one field to update" });
    }

    const updated = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json(updated);
  } catch (error) {
    if (handleDuplicateError(error, res)) return;
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: `Invalid student ID: '${id}'` });
    }

    const deleted = await Student.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({ message: "Student deleted successfully", student: deleted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
