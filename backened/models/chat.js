const mongoose = require("mongoose");
const chatSchema = new mongoose.Schema(
    {
        sessionId:{
            type:String,
            required:true,
            index:true
        },
        
            messages:[
                {
                    role:{
                        type:String,
                        enum:["user","assistant"],
                        required:true
                    },
                    content:{
                        type:String,
                        required:true
                    }
                }
            ]
        },
        {
            timestamps:true
        }
    
);
module.exports = mongoose.model("chat",chatSchema);