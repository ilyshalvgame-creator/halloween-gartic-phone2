const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));

let rooms = {};

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('createRoom', (data) => {
        if (!rooms[data.room]) {
            rooms[data.room] = { players: [], settings: data.settings };
        }
        socket.join(data.room);
        rooms[data.room].players.push(socket.id);
        io.to(data.room).emit('updatePlayers', rooms[data.room].players.length);
    });

    socket.on('disconnect', () => {
        for (let room in rooms) {
            rooms[room].players = rooms[room].players.filter(id => id !== socket.id);
            io.to(room).emit('updatePlayers', rooms[room].players.length);
        }
        console.log('User disconnected:', socket.id);
    });
});

http.listen(PORT, () => {
    console.log('Server running on port', PORT);
});
