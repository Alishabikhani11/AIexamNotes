import express from "express"
import dotenv from "dotenv"
import connectDb from "./utils/connectDb.js"
dotenv.config()
import cookieParser from "cookie-parser"
import cors from "cors"
import { stripeWebhook } from "./controllers/credits.controller.js"

import authRouter from "./routes/auth.route.js"
import userRouter from "./routes/user.route.js"
import notesRouter from "./routes/generate.route.js"
import pdfRouter from "./routes/pdf.route.js"
import creditRouter from "./routes/credits.route.js"
import documentRouter from "./routes/document.route.js"
const app=express()

app.post(
    "/api/credits/webhook",
    express.raw({type:"application/json"}),
    stripeWebhook
);

app.use(cors(
    {origin:process.env.CLIENT_URL || "http://localhost:5173",
        credentials:true,
        methods:["GET","POST","PUT","DELETE","OPTIONS"]
    }
))



app.use(express.json())
app.use(cookieParser())

const PORT=process.env.PORT || 5000

app.listen(PORT,()=>{
    console.log(`server running on ${PORT}`)
    connectDb()
})

app.get("/",(req,res)=>{
    res.json({message:"ExamNotes AI Backend Running"})
})

app.use("/api/documents",documentRouter)
app.use("/api/auth",authRouter)
app.use("/api/user",userRouter)
app.use("/api/notes",notesRouter)
app.use("/api/pdf",pdfRouter)
app.use("/api/credit",creditRouter)

