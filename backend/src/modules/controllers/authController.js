const authService = require('../services/authService');
const userRepository = require('../repositories/userRepository');

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const user = await authService.register({ name, email, password });
    return res.status(201).json({ user });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const { user, token } = await authService.login({ email, password });
    return res.json({ user, token });
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await userRepository.findUserById(req.user.userId);
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  me
};
