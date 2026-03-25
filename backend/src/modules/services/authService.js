const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const userRepository = require('../repositories/userRepository');

async function register({ name, email, password }) {
  const existing = await userRepository.findUserByEmail(email);
  if (existing) {
    const error = new Error('Email already in use');
    error.status = 400;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userRepository.createUser({
    id: uuidv4(),
    name,
    email,
    passwordHash
  });

  return user;
}

async function login({ email, password }) {
  const user = await userRepository.findUserByEmail(email);
  if (!user) {
    const error = new Error('Invalid credentials');
    error.status = 401;
    throw error;
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    const error = new Error('Invalid credentials');
    error.status = 401;
    throw error;
  }

  const token = jwt.sign({ userId: user.id, email: user.email, name: user.name }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });

  return { user, token };
}

module.exports = {
  register,
  login
};
