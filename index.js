import dotenv from "dotenv";

dotenv.config({
    path: "./.env"
});

const startServer = async () => {
    const { default: connectDB } = await import("./src/config/db.js");
    const { app } = await import("./app.js");

    await connectDB();

    app.listen(process.env.PORT || 5000, () => {
        console.log(`SERVER is RUNNING ON ${process.env.PORT}`);
    });
};

startServer();