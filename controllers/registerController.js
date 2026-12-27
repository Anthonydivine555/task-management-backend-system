const userDB = {
  users: require("../models/users.json"),
  setUsers: function (data) {
    this.users = data;
  },
};
const ROLES_LIST = require("../config/roles_list");


const fsPromises = require("fs").promises;
const path = require("path");
const bcrypt = require("bcrypt");
const { v4: uuid } = require('uuid');

const handleNewUser = async (req, res) => {
  const { user, pwd, email } = req.body;

  if (!user || !pwd || !email)
    return res
      .status(400)
      .json({ message: "Username, password and email are required." });

  // check for duplicate username in the db
  const duplicate = userDB.users.find((person) => person.username === user);
  if (duplicate) return res.sendStatus(409); //conflict

   try{
      // encrypt the password
      const hashedPwd = await bcrypt.hash(pwd, 10)

      // create an id for the new user
      const newUserId = uuid()

      // store the new user 
      const newUser = {"userId": newUserId, "username": user, "password": hashedPwd, "roles": [ROLES_LIST.user], "email": email }
      userDB.setUsers([...userDB.users, newUser])
      await fsPromises.writeFile(
        path.join(__dirname, '..', 'models', 'users.json'),
        JSON.stringify(userDB.users)
      )
      
      res.status(201).json({'success': `New user ${user} created`})
    } catch(err) {
      res.status(500).json({'message': err.message})
    }
};


module.exports = { handleNewUser };
