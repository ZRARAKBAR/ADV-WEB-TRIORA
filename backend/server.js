import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config();

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import { Server } from "socket.io";
import http ,{createServer} from "http";



const app = express();

app.use(
  cors({
    origin: [process.env.CLIENT_URL || "http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => res.send("TRIORA API is running"));
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

const server = http.createServer(app);
const io =new Server(server,{
  cors:{
    origin: "*",
    methods: ["GET", "POST"]
  }
})

const onlineUsers =  {};

io.on("connection",(socket)=>{ //app open krna
console.log("new user connected");
console.log(socket.id);

socket.on("user_joinied",(username)=>{ //chat open krna
  onlineUsers[socket.id] = username;
  console.log(`${username} joined the chat`);

  io.emit("user_joined", {
    message: `${username} joined the chat`,
    onlineUsers: Object.values(onlineUsers)
  });
});

socket.on("send_message", (data) =>{

  console.log("message recieved");
  io.emit("receive_message", {
    username: data.username,
    message: data.message,
    time: new Date().toLocaleTimeString()
  });
});


socket.on("disconnect", (socket) => {
  const username = onlineUsers[socket.id];
  delete onlineUsers[socket.id];
  console.log(`${username} disconnected`);


  io.emit("user_left", {
    message: `${username} left the chat`,
    onlineUsers: Object.values(onlineUsers)
  });
});

});
const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Socket.IO is running on port ${PORT}`);
  });
}).catch((error) => {
  console.error("Database connection failed:", error);
});
