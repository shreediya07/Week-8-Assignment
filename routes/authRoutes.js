/* Import required packages and User model */
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

/* Create Express router */
const router = express.Router();

/* Function to generate JWT authentication token */
function createToken(userId) {
  return jwt.sign(
    { id: userId }, // Store user ID in the token
    process.env.JWT_SECRET, // Use secret key from environment variables
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d" // Set token expiration
    }
  );
}

/* User Signup Route */
router.post("/signup", async (req, res, next) => {
  try {
    /* Get name, email, and password from request body */
    const { name, email, password } = req.body;

    /* Check whether all required fields are provided */
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required."
      });
    }

    /* Validate password length */
    if (String(password).length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    /* Convert email to lowercase and remove extra spaces */
    const normalizedEmail = String(email).trim().toLowerCase();

    /* Check whether the email already exists in the database */
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    /* Prevent registration with an existing email */
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    /* Hash the password securely before storing it */
    const hashedPassword = await bcrypt.hash(password, 12);

    /* Create a new user in the MongoDB database */
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    /* Return JWT token and user details after successful signup */
    return res.status(201).json({
      token: createToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    /* Pass errors to the error-handling middleware */
    next(error);
  }
});

/* User Login Route */
router.post("/login", async (req, res, next) => {
  try {
    /* Get email and password from request body */
    const { email, password } = req.body;

    /* Check whether email and password are provided */
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    /* Find the user using the normalized email address */
    const user = await User.findOne({
      email: String(email).trim().toLowerCase()
    });

    /* Verify user existence and compare the password */
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    /* Return JWT token and user information after login */
    return res.json({
      token: createToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    /* Pass errors to the error-handling middleware */
    next(error);
  }
});

/* Export router to use in server.js */
module.exports = router;
