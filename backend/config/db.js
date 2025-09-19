import mongoose from "mongoose";

export const connectDB = async () => {
    await mongoose.connect('mongodb+srv://saniaa1416:sania495@cluster0.cvmzjt7.mongodb.net/TaskFlow')
    .then(() => console.log("DB connected"));
}