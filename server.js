const express = require("express");
const redis = require("redis");

const app = express();
app.use(express.json());

const client = redis.createClient({
    url: process.env.REDIS_URL
});

client.connect();

const LOCK_TIME = 10; // seconds

app.post("/book", async (req, res) => {
    const seatId = req.body.seatId;

    const lockKey = `lock:seat:${seatId}`;

    const lock = await client.set(lockKey, "locked", {
        NX: true,
        EX: LOCK_TIME
    });

    if (!lock) {
        return res.json({
            message: "Seat already locked or booked"
        });
    }

    // simulate booking process
    setTimeout(async () => {
        await client.set(`seat:${seatId}`, "booked");
        await client.del(lockKey);
    }, 2000);

    res.json({
        message: `Seat ${seatId} booked successfully`
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
