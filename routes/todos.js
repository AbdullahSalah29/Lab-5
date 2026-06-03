const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");

const auth = require("../middleware/auth");
const Todo = require("../models/Todo");

router.get("/", auth, async (req, res, next) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const skip = Number(req.query.skip) || 0;

    const todos = await Todo.find()
      .skip(skip)
      .limit(limit)
      .populate("userId", "username");

    res.json(todos);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  auth,
  [
    body("title")
      .notEmpty()
      .withMessage("title is required")
      .isLength({ min: 5, max: 20 })
      .withMessage("title must be between 5 and 20 characters"),
    body("tags")
      .optional()
      .isArray()
      .withMessage("tags must be an array"),
    body("tags.*")
      .optional()
      .isLength({ max: 10 })
      .withMessage("each tag must be at most 10 characters")
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const { title, tags } = req.body;

      const todo = await Todo.create({
        userId: req.userId,
        title,
        tags
      });

      res.json(todo);
    } catch (error) {
      if (error.name === "ValidationError") {
        return res.status(400).json({
          error: error.message
        });
      }

      next(error);
    }
  }
);



router.get("/:userId", auth, async (req, res, next) => {
  try {

    if (req.params.userId !== req.userId) {
      return res.status(403).json({
        error: "you are not allowed to view these todos"
      });
    }

    const todos = await Todo.find({
      userId: req.params.userId
    }).populate("userId", "username");

    res.json(todos);
  } catch (error) {
    next(error);
  }
});



router.patch(
  "/:id",
  auth,
  [
    body("title")
      .optional()
      .isLength({ min: 5, max: 20 })
      .withMessage("title must be between 5 and 20 characters"),
    body("status")
      .optional()
      .isString()
      .withMessage("status must be a string"),
    body("tags")
      .optional()
      .isArray()
      .withMessage("tags must be an array"),
    body("tags.*")
      .optional()
      .isLength({ max: 10 })
      .withMessage("each tag must be at most 10 characters")
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const todo = await Todo.findById(req.params.id);

      if (!todo) {
        return res.status(404).json({
          error: "todo not found"
        });
      }

      if (todo.userId.toString() !== req.userId) {
        return res.status(403).json({
          error: "you are not allowed to edit this todo"
        });
      }

      if (req.body.title !== undefined) {
        todo.title = req.body.title;
      }

      if (req.body.status !== undefined) {
        todo.status = req.body.status;
      }

      if (req.body.tags !== undefined) {
        todo.tags = req.body.tags;
      }

      await todo.save();

      res.json(todo);
    } catch (error) {
      if (error.name === "ValidationError") {
        return res.status(400).json({
          error: error.message
        });
      }

      next(error);
    }
  }
);





router.delete("/:id", auth, async (req, res, next) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({
        error: "todo not found"
      });
    }

    if (todo.userId.toString() !== req.userId) {
      return res.status(403).json({
        error: "you are not allowed to delete this todo"
      });
    }

    await Todo.findByIdAndDelete(req.params.id);

    res.json({
      message: "todo deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;