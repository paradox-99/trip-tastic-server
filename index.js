const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.db_name}:${process.env.db_password}@cluster0.qp0botc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

async function run() {
    try {
        // await client.connect();

        const spotsCollection = client.db("trip_tastic").collection("spots");
        const usersCollection = client.db("trip_tastic").collection("users");
        const countriesCollection = client.db("trip_tastic").collection("countries");

        // spots apis
        app.post("/add-new-spot", async (req, res) => {
            const data = req.body;
            data.cost = parseInt(data.cost);
            const result = await spotsCollection.insertOne(data);
            res.send(result);
        });
        app.get("/spots", async (req, res) => {
            const cursor = await spotsCollection.find();
            const result = await cursor.toArray();
            res.send(result);
        });
        app.get("/spots-home", async (req, res) => {
            const cursor = await spotsCollection.find().limit(9);
            const result = await cursor.toArray();
            res.send(result);
        });
        app.get("/spots/:id", async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await spotsCollection.findOne(query);
            res.send(result);
        });
        app.get("/find-spots/:id", async (req, res) => {
            const id = req.params.id;
            const query = { user_id: id };
            const cursor = await spotsCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        });

        // user apis
        app.get("/findUser/:uid", async (req, res) => {
            const uid = req.params.uid;
            const query = { uid: uid };
            const result = await usersCollection.findOne(query);
            if (result) res.send(true);
            else res.send(false);
        });

        app.put("/updateUser/:id", async (req, res) => {
            const id = req.params.id;
            const user = req.body;
            // console.log(id);
            const query = { uid: id };
            const options = { upsert: true };
            const updateData = {
                $set: {
                    lastSignInTime: user.lastSignInTime,
                },
            };

            const result = await usersCollection.updateOne(
                query,
                updateData,
                options,
            );
            res.send(result);
        });
        app.put("/updateSpot/:id", async (req, res) => {
            const id = req.params.id;
            const spot = req.body;
            spot.cost = parseInt(spot.cost);
            console.log(id);
            const query = { _id: new ObjectId(id) };
            const options = { upsert: true };
            const updateData = {
                $set: {
                    name: spot.name,
                    email: spot.email,
                    country: spot.country,
                    spot_name: spot.spot_name,
                    spot_location: spot.spot_location,
                    cost: spot.cost,
                    photo_url: spot.photo_url,
                    seasonality: spot.seasonality,
                    travel_time: spot.travel_time,
                    annual_visitors: spot.annual_visitors,
                    description: spot.description,
                },
            };

            const result = await spotsCollection.updateOne(
                query,
                updateData,
                options,
            );
            res.send(result);
        });

        app.post("/users", async (req, res) => {
            const data = req.body;
            const result = await usersCollection.insertOne(data);
            // console.log(data);
            res.send(result);
        });
        app.get("/users", async (req, res) => {
            const cursor = await usersCollection.find();
            const result = await cursor.toArray();
            res.send(result);
        });

        // sorting function
        app.get("/sort-by/:value", async (req, res) => {
            const value = parseInt(req.params.value);
            const result = await spotsCollection.find({}).sort({ cost: value });
            const spots = await result.toArray();
            // console.log(spots);
            res.send(spots);
        });

        //delete spot
        app.delete("/spot-delete/:id", async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await spotsCollection.deleteOne(query);
            res.send(result);
        });

        // countries api
        app.get('/countries', async(req, res) => {
            const cursor = await countriesCollection.find();
            const result = await cursor.toArray();
            res.send(result);
        })
        app.get('/countries/:name', async(req, res) => {
            const name = req.params.name;
            const query = { country: name };
            const cursor = await spotsCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        })

        // await client.db("admin").command({ ping: 1 });
        // console.log(
            // "Pinged your deployment. You successfully connected to MongoDB!",
        // );
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);

app.get("/", (req, res) => {
    res.send("Welcome to TripTastic tourism site. You are in server side.");
});

app.listen(port, () => {
    console.log(`Running in port no: ${port}`);
});
