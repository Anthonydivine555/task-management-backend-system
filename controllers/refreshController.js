const userDB = {
  users: require("../models/users.json"),
  setUsers: function (data) {
    this.users = data;
  },
};

const jwt = require("jsonwebtoken");
require("dotenv").config();

const handleRefreshToken = (req, res) => {
  const cookies = req.cookies;
  
  if (!cookies?.jwt) return res.sendStatus(401); // unauthorized

  const refreshToken = cookies.jwt;
  const foundUser = userDB.users.find(
    (person) => person.refreshToken === refreshToken,
  );
  if (!foundUser) return res.sendStatus(403); //forbidden

  jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, decoded) => {
    if (err || foundUser.userId !== decoded.userId)
      return res.sendStatus(401);

    const roles = Object.values(foundUser.roles);
    const accessToken = jwt.sign(
      {
        userInfo: {
          username: decoded.username,
          roles: roles,
          userId: decoded.userId,
        },
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "30s" },
    );
    res.json({ accessToken });
  });
};

module.exports = { handleRefreshToken };
