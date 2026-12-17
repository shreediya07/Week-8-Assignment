/* Import required packages and Task model */
const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const protect = require("../middleware/authMiddleware");

/* Create Express router */
const router = express.Router();

/* Protect all task routes using JWT authentication */
router.use(protect);

/* GET: Fetch all tasks belonging to the logged-in user */
router.get("/", async (req, res, next) => {
  try {
    // Find tasks owned by the authenticated user
    const tasks = await Task.find({ user: req.user.id })
      .sort({ createdAt: -1 }); // Display newest tasks first

    // Return the tasks as JSON
    res.json(tasks);
  } catch (error) {
    // Pass errors to error-handling middleware
    next(error);
  }
});

/* GET: Fetch a single task by its ID */
router.get("/:id", async (req, res, next) => {
  try {
    // Validate the task ID format
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    // Find the task by ID and authenticated user ID
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    // Return 404 if the task does not exist
    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    // Return the task data
    res.json(task);
  } catch (error) {
    // Pass errors to error-handling middleware
    next(error);
  }
});

/* POST: Create a new task */
router.post("/", async (req, res, next) => {
  try {
    // Extract task details from the request body
    const {
      title,
      description = "",
      dueDate = null,
      isCompleted = false
    } = req.body;

    // Validate the task title
    if (!title || !String(title).trim()) {
      return res.status(400).json({
        message: "Task title is required."
      });
    }

    // Validate the due date if provided
    if (dueDate && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({
        message: "Please provide a valid due date."
      });
    }

    // Save the new task in MongoDB
    const task = await Task.create({
      title: String(title).trim(),
      description: String(description).trim(),
      dueDate: dueDate || null,
      isCompleted: Boolean(isCompleted),
      user: req.user.id // Assign task to the logged-in user
    });

    // Return the created task with status 201
    res.status(201).json(task);
  } catch (error) {
    // Pass errors to error-handling middleware
    next(error);
  }
});

/* PUT: Update the details of an existing task */
router.put("/:id", async (req, res, next) => {
  try {
    // Validate the task ID
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    // Create an object to store updated fields
    const updates = {};

    // Update task title if provided
    if (req.body.title !== undefined) {
      if (!String(req.body.title).trim()) {
        return res.status(400).json({
          message: "Task title cannot be empty."
        });
      }

      updates.title = String(req.body.title).trim();
    }

    // Update task description if provided
    if (req.body.description !== undefined) {
      updates.description = String(req.body.description).trim();
    }

    // Update due date if provided
    if (req.body.dueDate !== undefined) {
      if (
        req.body.dueDate &&
        Number.isNaN(Date.parse(req.body.dueDate))
      ) {
        return res.status(400).json({
          message: "Please provide a valid due date."
        });
      }

      updates.dueDate = req.body.dueDate || null;
    }

    // Update task completion status if provided
    if (req.body.isCompleted !== undefined) {
      updates.isCompleted = Boolean(req.body.isCompleted);
    }

    // Update the task in MongoDB
    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      updates,
      {
        new: true, // Return the updated task
        runValidators: true // Apply schema validation
      }
    );

    // Return 404 if the task was not found
    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    // Return the updated task
    res.json(task);
  } catch (error) {
    // Pass errors to error-handling middleware
    next(error);
  }
});

/* PATCH: Update the completion status of a task */
router.patch("/:id", async (req, res, next) => {
  try {
    // Validate the task ID
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    // Ensure isCompleted is a boolean value
    if (typeof req.body.isCompleted !== "boolean") {
      return res.status(400).json({
        message: "isCompleted must be a boolean."
      });
    }

    // Update only the task completion status
    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        isCompleted: req.body.isCompleted
      },
      {
        new: true, // Return updated task
        runValidators: true // Apply schema validation
      }
    );

    // Return 404 if the task was not found
    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    // Return the updated task
    res.json(task);
  } catch (error) {
    // Pass errors to error-handling middleware
    next(error);
  }
});

/* DELETE: Delete a task by its ID */
router.delete("/:id", async (req, res, next) => {
  try {
    // Validate the task ID
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    // Delete the task belonging to the authenticated user
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    // Return 404 if the task was not found
    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    // Return successful deletion response
    res.status(200).json({
      message: "Task deleted successfully.",
      id: task._id
    });
  } catch (error) {
    // Pass errors to error-handling middleware
    next(error);
  }
});

/* Export router to use in server.js */
module.exports = router;
