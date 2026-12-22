
const WebSocket = require("ws");
const { randomUUID } = require("crypto");

// Create WebSocket server
const wss = new WebSocket.Server({ port: 8080 });

console.log("WebSocket server running on port 8080");

wss.on("connection", (socket) => {

    // Generate unique ID for every client
    const userId = randomUUID();

    socket.userId = userId;

    console.log("New user connected:", userId);

    // Send user ID to connected client
    socket.send(JSON.stringify({
        type: "connected",
        userId: userId
    }));
socket.on("error", (error) => {
    console.log("Socket error:", error.message);
});

    // Receive messages
    socket.on("message", (data) => {

        const message = JSON.parse(data.toString());

        console.log("Received:", message);

        // PRIVATE MESSAGING
        if (message.type === "private") {

            for (const client of wss.clients) {

                if (
                    client.userId === message.targetId &&
                    client.readyState === WebSocket.OPEN
                ) {
                    client.send(JSON.stringify({
                        type: "private",
                        senderId: socket.userId,
                        text: message.text
                    }));

                    break;
                }
            }

        }

        // BROADCASTING
        else if (message.type === "broadcast") {

            for (const client of wss.clients) {

                if (
                    client !== socket &&
                    client.readyState === WebSocket.OPEN
                ) {
                    client.send(JSON.stringify({
                        type: "broadcast",
                        senderId: socket.userId,
                        text: message.text
                    }));
                }
            }

        }

    });

    // Detect disconnection
    socket.on("close", () => {
        console.log("Client disconnected:", socket.userId);
    });

});
