const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
require("dotenv").config();

const auth = require("../middleware/auth");
const User = require("../models/User");
const Todo = require("../models/Todo");

router.post(
  "/register",
  [
    body("username").notEmpty().withMessage("username is required"),
    body("password").notEmpty().withMessage("password is required")
    .isLength({ min: 8 })
    .withMessage("password must be at least 8 characters"),
    body("firstName")
      .notEmpty()
      .withMessage("firstName is required")
      .isLength({ min: 3, max: 15 })
      .withMessage("firstName must be between 3 and 15 characters"),
    body("age")
      .optional()
      .isInt({ min: 13 })
      .withMessage("age must be at least 13")
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const { username, password, firstName, age } = req.body;

      await User.create({
        username,
        password,
        firstName,
        age
      });

      res.json({
        message: "user was registered successfully"
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({
          error: "username already exists"
        });
      }

      if (error.name === "ValidationError") {
        return res.status(400).json({
          error: error.message
        });
      }

      next(error);
    }
  }
);

router.post(
  "/login",
  [
    body("username").notEmpty().withMessage("username is required"),
    body("password").notEmpty().withMessage("password is required")
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const { username, password } = req.body;

      let user;

      try {
        user = await User.login(username, password);
      } catch (error) {
        return res.status(401).json({
          error: "invalid credentials"
        });
      }

      const token = jwt.sign(
        { userId: user._id},
        process.env.SECRET,
        { expiresIn: "2h" }
      );

      const todos = await Todo.find({ userId: user._id }).populate("userId", "username");

      res.json({
        message: "logged in successfully",
        username: user.username,
        userId: user._id,
        todos,
        token
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/", auth, async (req, res, next) => {
  try {
    const users = await User.find({}, "firstName");
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.patch(
  "/",
  auth,
  [
    body("firstName")
      .optional()
      .isLength({ min: 3, max: 15 })
      .withMessage("firstName must be between 3 and 15 characters"),
    body("age")
      .optional()
      .isInt({ min: 13 })
      .withMessage("age must be at least 13"),
    body("password")
      .optional()
      .notEmpty()
      .withMessage("password cannot be empty")
      .isLength({ min: 8 })
      .withMessage("password must be at least 8 characters")
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const user = await User.findById(req.userId);

      if (!user) {
        return res.status(404).json({
          error: "user not found"
        });
      }

      if (req.body.firstName !== undefined) {
        user.firstName = req.body.firstName;
      }

      if (req.body.age !== undefined) {
        user.age = req.body.age;
      }

      if (req.body.password !== undefined) {
        user.password = req.body.password;
      }

      await user.save();

      res.json({
        message: "user was edited successfully",
        user: {
            _id: user._id,
            username: user.username,
            firstName: user.firstName,
            age: user.age
             }
      });

    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({
          error: "username already exists"
        });
      }

      if (error.name === "ValidationError") {
        return res.status(400).json({
          error: error.message
        });
      }

      next(error);
    }
  }
);

router.delete("/", auth, async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.userId);

    if (!user) {
      return res.status(404).json({
        error: "user not found"
      });
    }

    await Todo.deleteMany({ userId: req.userId });

    res.json({
      message: "user deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;