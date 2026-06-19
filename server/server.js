const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

// store room code
const roomCode = {};

io.on("connection", (socket) => {
  console.log("User Connected");

  // JOIN ROOM
  socket.on("join-room", ({ roomId }) => {
    socket.join(roomId);
    socket.roomId = roomId;

    // send existing code to new user
    if (!roomCode[roomId]) {
      roomCode[roomId] = "";
    }

    socket.emit("load-code", roomCode[roomId]);
  });

  // CODE CHANGE (REAL SYNC FIX)
  socket.on("code-change", ({ roomId, code }) => {
    roomCode[roomId] = code;

    socket.to(roomId).emit("receive-code", code);
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected");
  });
});

server.listen(5000, () => {
  console.log("Server Running on Port 5000");
});