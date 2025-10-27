require('dotenv').config()
require('./src/config/db');
const express = require('express');
const cors = require("cors");
const bodyparser = require("body-parser");
const routes = require('./src/routes');

const app = express();
const port = process.env.PORT || 8000;

app.use(bodyparser.json({ limit: "500mb" }));
app.use(
    bodyparser.urlencoded({
        limit: "500mb",
        extended: true,
        parameterLimit: 50000,
    })
);
app.use(cors());

app.use('/api', routes);
app.get('/', (req, res) => {
    res.send("API is up and running | Node js | Express js | postgreSQL");
})

app.listen(port, () => console.log(`Server is successfully running on port ${port}`))
