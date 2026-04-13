import mongoose from 'mongoose'
import { DB_NAME } from '../../constant.js';
const connectDB=async ()=>{
    try{
 const connectionInstance= await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
 console.log(`Mongodb connected !! DB HOST:${connectionInstance.connection.host}`)
    }catch(e){
        console.log("MONOGODB CONNECTION ERROR", e);
        process.exit(1);
    }
}
export default connectDB