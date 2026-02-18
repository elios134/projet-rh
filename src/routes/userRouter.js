import express from "express"
import { getLogin, getRegister, postLogin, postRegister, getLogout, getForgotPwd, postForgotPwd, getResetPassword, postResetPassword } from "../controllers/userController.js"
import { getHome } from "../controllers/homeController.js"
import { authguard } from "../services/authguard.js"

export const userRouter = express.Router()

userRouter.get("/", getRegister)
userRouter.post("/", postRegister)

userRouter.get("/home", authguard, getHome)

userRouter.get("/login", getLogin)
userRouter.post("/login", postLogin)
userRouter.get("/logout", getLogout)

userRouter.get("/pwdForgot", getForgotPwd)
userRouter.post("/pwdForgot", postForgotPwd)

userRouter.get("/reset-password/:token", getResetPassword)
userRouter.post("/reset-password/:token", postResetPassword)