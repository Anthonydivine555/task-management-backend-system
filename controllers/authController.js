const userDB = {
  users: require("../models/users.json"),
  setUsers: function (data) {
    this.users = data;
  },
};

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const fsPromises = require("fs").promises;
const path = require("path");

const handleLogin = async (req, res) => {
  const { email, pwd } = req.body;

  if (!email || !pwd)
    return res
      .status(400)
      .json({ message: "Email and password are required." });

  const findUser = userDB.users.find((person) => person.email === email);
  if (!findUser) return res.status(401).json({
    message: "email not found"
  }); //unauthorized

  const match = await bcrypt.compare(pwd, findUser.password);
  if (match) {

    // create jwts
    const accessToken = jwt.sign(
      {
        userInfo: {
          username: findUser.username,
          roles: findUser.roles,
          userId: findUser.userId,
        },
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "5m" },
    );

    const refreshToken = jwt.sign(
      { userId: findUser.userId },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "1d" },
    );

    const otherUsers = userDB.users.filter(
      (person) => person.userId !== findUser.userId,
    );
    const currentUser = { ...findUser, refreshToken };
    userDB.setUsers([...otherUsers, currentUser]);
    
    await fsPromises.writeFile(
      path.join(__dirname, "..", "models", "users.json"),
      JSON.stringify(userDB.users),
    );

    res.cookie("jwt", refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken });
  } else {
    res.status(401).json({
      message: "invalid password"
    });
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    // Get the authenticated user's ID
    const { userId } = req;

    // Find the currently authenticated user
    const currentUser = userDB.users.find((user) => user.userId === userId);

    // Check if the user still exists
    if (!currentUser) {
      return res.sendStatus(404);
    }

    // Return user details without the password
    const { password, refreshToken, ...userInfo } = currentUser;

    res.status(200).json(userInfo);
  } catch (err) {
    next(err);
  }
};

module.exports = { handleLogin, getCurrentUser };
