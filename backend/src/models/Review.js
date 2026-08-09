import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({

    providerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Provider",
        required:true
    },

    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    bookingId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Booking",
        required:true
    },

    userName:String,

    rating:{
        type:Number,
        min:1,
        max:5
    },

    title:String,

    comment:String,

    helpful:{
        type:Number,
        default:0
    }

},{
    timestamps:true
});

export default mongoose.model("Review",reviewSchema);