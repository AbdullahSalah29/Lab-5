const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  firstName: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 15
  },
  age: {
    type: Number,
    min: 13
  }
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return
  }

  this.password = await bcrypt.hash(this.password, 10);
  return
});

userSchema.methods.comparePassword = async function (plainPassword) {
  return await bcrypt.compare(plainPassword, this.password);
};

userSchema.statics.login = async function (username, password) {
  const user = await this.findOne({ username });

  if (!user) {
    throw new Error("invalid credentials");
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new Error("invalid credentials");
  }

  return user;
};

module.exports = mongoose.model("User", userSchema);