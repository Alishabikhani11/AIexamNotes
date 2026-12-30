import { createRemoteJWKSet, jwtVerify } from "jose"
import UserModel from "../models/user.model.js"
import {getToken} from "../utils/token.js"

const prod = process.env.NODE_ENV === "production"
const cookieOptions = { secure: prod, sameSite: prod ? "none" : "lax" }
const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"))

export const googleAuth=async (req,res)=>{
try{
const { payload } = await jwtVerify(req.body.idToken, keys, {
    issuer: "https://securetoken.google.com/authexamnotes-b8626",
    audience: "authexamnotes-b8626",
})
if (!payload.email_verified) return res.status(401).json({ message: "Email not verified" })
const { email } = payload
const name = payload.name || email
let user=await UserModel.findOne({email})
if(!user){
    user= await UserModel.create({
        name,email
    })
}
let token=await getToken(user._id)

res.cookie("token",token,{
    httpOnly:true,
    ...cookieOptions,
    maxAge:7*24*60*60*1000

})
return res.status(200).json(user)
}

catch(error){
return res.status(500).json({message:`googleSignup Error ${error}`})
}
}

export const logOut=async(req,res)=>{
    try{
        await res.clearCookie("token", cookieOptions)
        return res.status(200).json({message:"Logout Successfully"})
    }
    catch(error){
        return res.status(500).json({message:`Logout Error ${error}`})
    }
}
