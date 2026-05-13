import mongoose from "mongoose";

//const connectDB = async () => {
//    try {
//        await mongoose.connect(process.env.MONGO_URI);
//        console.log("Connected with MONGODB");
//    } catch (error) {
//        console.log("ERROR: ", error);
//    }
//}

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI was not found.")
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected with MONGODB")
}

export default connectDB;