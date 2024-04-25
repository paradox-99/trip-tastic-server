const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Welcome to TripTastic tourism site. You are in server side.' );
})

app.listen(port, () =>  {
    console.log(`Running in port no: ${port}`);
});
