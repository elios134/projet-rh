import express from "express"
import "dotenv/config"
import { createServer } from "http"
import { userRouter } from "./routes/userRouter.js"
import { homeRouter } from "./routes/homeRouter.js"
import { employeRouter } from "./routes/employeRouter.js"
import { computerRouter } from "./routes/computerRouter.js"
import { messageRouter } from "./routes/messageRouter.js"
import { initWebSocket } from "./services/websocket.js"
import session from "express-session"
import { absenceRouter } from "./routes/absenceRouter.js"

const app = express()
const httpServer = createServer(app)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static("./public"))
app.use(session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false
}))

// Routes
app.use(userRouter)
app.use(homeRouter)
app.use("/employes", employeRouter)
app.use("/computers", computerRouter)
app.use(messageRouter)
app.use(absenceRouter)

// WebSocket
initWebSocket(httpServer)

httpServer.listen(process.env.PORT, (error) => {
    if (error) {
        console.log(error)
    } else {
        console.log(`Connecté sur le port ${process.env.PORT}`)
    }
})