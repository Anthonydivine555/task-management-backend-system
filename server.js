const express = require("express");
const app = express();
const path = require("path");
const cors = require("cors");
const corsOptions = require("./config/corsOptions");
const credentials = require("./middleware/credentials");
const verifyJwt = require('./middleware/verifyJwt')
const cookieParser = require("cookie-parser");
const errorHandler = require("./middleware/errorHandler");


const PORT = process.env.PORT || 3500

app.use(credentials);

app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: false }));

// built-in middleware for json
app.use(express.json());

// middleware for cookies
app.use(cookieParser())

app.use('/register', require('./routes/registerRoutes'))
app.use('/auth', require('./routes/authRoutes'))
app.use('/refresh', require('./routes/refreshRoutes'))
app.use('/logout', require('./routes/logoutRoutes'))

app.use(verifyJwt);
app.use('/test', require('./routes/api/testRoutes'))
app.use('/users', require('./routes/api/usersRoutes'))
app.use('/tasks', require('./routes/api/tasksRoutes'))


app.use(errorHandler);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
