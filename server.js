const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Serve static frontend files
app.use(express.static(path.join(__dirname, "public")));

// In-memory room state
const rooms = new Map();

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // 1. Join or create room
  socket.on("join-room", ({ roomId, username, isHost }) => {
    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.username = username || "Guest";
    socket.data.isHost = isHost;

    if (!rooms.has(roomId)) {
      rooms.set(roomId, { hostId: null, users: [] });
    }

    const room = rooms.get(roomId);
    if (isHost) {
      room.hostId = socket.id;
    }
    room.users.push({ id: socket.id, username: socket.data.username, isHost });

    socket.to(roomId).emit("user-joined", {
      userId: socket.id,
      username: socket.data.username
    });

    io.to(roomId).emit("room-users", room.users);
    console.log(`${socket.data.username} joined room: ${roomId}`);
  });

  // 2. WebRTC Signaling
  socket.on("webrtc-offer", ({ targetId, offer }) => {
    io.to(targetId).emit("webrtc-offer", {
      senderId: socket.id,
      offer
    });
  });

  socket.on("webrtc-answer", ({ targetId, answer }) => {
    io.to(targetId).emit("webrtc-answer", {
      senderId: socket.id,
      answer
    });
  });

  socket.on("webrtc-ice-candidate", ({ targetId, candidate }) => {
    io.to(targetId).emit("webrtc-ice-candidate", {
      senderId: socket.id,
      candidate
    });
  });

  // 3. Video Playback Sync
  socket.on("sync-video", ({ roomId, action, currentTime }) => {
    socket.to(roomId).emit("sync-video", {
      action,
      currentTime
    });
  });

  // 4. Live Chat
  socket.on("chat-message", ({ roomId, message }) => {
    io.to(roomId).emit("chat-message", {
      username: socket.data.username,
      message,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
  });

  // 5. Disconnect handling
  socket.on("disconnect", () => {
    const { roomId, username } = socket.data;
    if (roomId && rooms.has(roomId)) {
      const room = rooms.get(roomId);
      room.users = room.users.filter((u) => u.id !== socket.id);

      if (room.users.length === 0) {
        rooms.delete(roomId);
      } else {
        io.to(roomId).emit("user-left", { userId: socket.id, username });
        io.to(roomId).emit("room-users", room.users);
      }
    }
    console.log(`User disconnected: ${socket.id}`);
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
