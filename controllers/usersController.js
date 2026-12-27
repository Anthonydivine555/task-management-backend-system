const userDB = {
  users: require("../models/users.json"),
  setUsers: function (data) {
    this.users = data;
  },
};
const ROLES_LIST = require('../config/roles_list');
const fsPromises = require('node:fs/promises');
const path = require('node:path');

const getAllUsers =(req, res) => {
  if (userDB.users.length === 0) return res.status(204).json({ message: 'No users found.' });

  const withoutPassword = userDB.users.map(user => {
    const { password, refreshToken, ...userWithoutPassword } = user
    return userWithoutPassword
  });
  res.json(withoutPassword);
}

const getUserById = (req, res) => {
  const { id } = req.params;
  const user = userDB.users.find(u => u.userId === id);
  if (!user) return res.status(404).json({ message: 'User not found.' });

  const { password, refreshToken, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
}


const updateUserRoles = async (req, res) => {
  try {
    const { id } = req.params;
    const { roles } = req.body;

    // 1. Validate submitted roles
    if (!Array.isArray(roles) || roles.length === 0) {
      return res.status(400).json({
        message: 'Please provide at least one role in an array.'
      });
    }

    // 2. Get all valid role values
    const validRoles = Object.values(ROLES_LIST);

    // 3. Ensure every submitted role is valid
    const invalidRoles = roles.filter(
      role => !validRoles.includes(role)
    );

    if (invalidRoles.length > 0) {
      return res.status(400).json({
        message: 'One or more submitted roles are invalid.',
        invalidRoles
      });
    }

    // 4. Prevent duplicate roles
    if (new Set(roles).size !== roles.length) {
      return res.status(400).json({
        message: 'Duplicate roles are not allowed.'
      });
    }

    // 5. Find the user whose roles we want to update
    const foundUser = userDB.users.find(
      user => user.userId  === id
    );

    if (!foundUser) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    // 6. Create updated users array
    const updatedUsers = userDB.users.map(user =>
      user.userId === id
        ? { ...user, roles }
        : user
    );

    // 7. Persist changes to JSON file
    await fsPromises.writeFile(
      path.join(__dirname, '..', 'models', 'users.json'),
      JSON.stringify(updatedUsers, null, 2)
    );

    // 8. Update in-memory user data
    userDB.setUsers(updatedUsers);

    // 9. Return updated user without exposing password
    const { password, refreshToken, ...userInfo } = {
      ...foundUser,
      roles
    };

    return res.status(200).json({
      message: 'User roles updated successfully.',
      user: userInfo
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: 'An error occurred while updating user roles.'
    });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;

   // Prevent an administrator from deleting their own account
    if (req.userId === id) {
      return res.status(403).json({
        message: 'You cannot delete your own account.'
      });
    }

  const foundUser = userDB.users.find(user => user.userId === id);
  if (!foundUser) return res.status(404).json({ message: 'User not found.' });

  try{
    const updatedUsers = userDB.users.filter(user => user.userId !== id);

    await fsPromises.writeFile(
       path.join(__dirname, '..', 'models', 'users.json'),
       JSON.stringify(updatedUsers, null, 2)
     );
  
     // Update in-memory data
     userDB.setUsers(updatedUsers);
  
     return res.status(200).json({
       message: 'User deleted successfully.'
     });
  } catch(err) {
    console.error(err);
    return res.status(500).json({
      message: 'An error occurred while deleting the user.'
    });
  }


}

module.exports = { updateUserRoles, getAllUsers, getUserById, deleteUser };
