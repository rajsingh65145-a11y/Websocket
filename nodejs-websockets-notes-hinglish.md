# Node.js WebSockets -- Learning Notes

> Beginner-friendly notes jo ab tak Node.js aur `ws` package ke saath
> WebSockets mein padhi gayi har cheez cover karte hain.

## 1. WebSockets kya hote hain?

WebSocket ek communication protocol hai jo client (jaise browser) aur
server ko ek persistent connection par dono directions mein communicate
karne deta hai.

Normal HTTP mein client request bhejta hai aur server response bhejta
hai. Us request-response cycle ke baad interaction generally khatam ho
jaata hai.

WebSockets mein, ek baar connection ban jaaye to: - Client server ko
messages bhej sakta hai. - Server bina naye HTTP request ka wait kiye
client ko messages bhej sakta hai. - Dono sides usi connection par
communicate karte reh sakte hain.

### Common use cases

-   Real-time chat applications
-   Live notifications
-   Multiplayer games
-   Live dashboards
-   Real-time location updates
-   Live price updates

## 2. HTTP vs WebSocket

  -----------------------------------------------------------------------
  HTTP                                WebSocket
  ----------------------------------- -----------------------------------
  Usually request-response model      Persistent connection par two-way
  follow karta hai.                   communication support karta hai.

  Generally client hi har request     Connection open hone ke baad koi
  start karta hai.                    bhi side message bhej sakti hai.

  Frequent updates ke liye baar baar  Server turant updates push kar
  polling karni pad sakti hai.        sakta hai.

  Normal APIs aur page/data requests  Real-time features ke liye useful
  ke liye useful hai.                 hai.
  -----------------------------------------------------------------------

### Polling kya hai?

Polling ka matlab hai ki client server se baar baar poochta hai ki koi
naya data available hai ya nahi.

For example, ek chat client har kuch seconds mein pooch sakta hai: "Koi
naye messages?" WebSockets connection open rakhkar is baar baar poochne
se bachate hain.

## 3. WebSocket handshake aur lifecycle

WebSocket connection ek HTTP-based handshake se start hota hai. Agar
server upgrade accept karta hai, to woh status
`101 Switching Protocols` ke saath respond karta hai. Phir connection
WebSocket communication par switch ho jaata hai.

Basic lifecycle mein ye stages hoti hain:

1.  **Connecting** -- Client connection banane ki koshish kar raha hai.
2.  **Open** -- Connection ban chuka hai aur messages exchange ho sakte
    hain.
3.  **Closing** -- Connection band hone ke process mein hai.
4.  **Closed** -- Connection band ho chuka hai.

## 4. Node.js WebSocket project set up karein

Ek project banayein aur `ws` package install karein:

``` bash
mkdir websocket-practice
cd websocket-practice
npm init -y
npm install ws
```

`ws` ek Node.js package hai jo WebSocket server aur client
functionality provide karta hai.

Humne CommonJS syntax use kiya:

``` javascript
const WebSocket = require("ws");
```

## 5. WebSocket server banayein

`server.js` create karein:

``` javascript
const WebSocket = require("ws");

// Port 8080 par ek WebSocket server banayein
const wss = new WebSocket.Server({ port: 8080 });

console.log("WebSocket server running on port 8080");

// Jab bhi koi client connect ho, ye callback chalayein
wss.on("connection", (socket) => {
    console.log("New client connected!");

    // Is connected client se messages receive karein
    socket.on("message", (message) => {
        console.log("Client says:", message.toString());

        // Isi client ko wapas ek message bhejein
        socket.send("Hello from WebSocket Server!");
    });

    // Detect karein ki ye client kab disconnect hota hai
    socket.on("close", () => {
        console.log("Client disconnected!");
    });
});
```

Server run karein:

``` bash
node server.js
```

### Important server concepts

  ----------------------------------------------------------------------------
  Code                                     Ye kya karta hai
  ---------------------------------------- -----------------------------------
  `new WebSocket.Server({ port: 8080 })`   Port 8080 par listen karne wala
                                           WebSocket server banata hai.

  `wss`                                    WebSocket server ko represent
                                           karta hai.

  `wss.on("connection", callback)`         Client connect hone par callback
                                           chalata hai.

  `socket`                                 Us client ke individual connection
                                           ko represent karta hai.

  `socket.on("message", callback)`         Us client se aaye messages sunta
                                           hai.

  `socket.send(data)`                      Us socket wale client ko data
                                           bhejta hai.

  `socket.on("close", callback)`           Us client ka connection band hone
                                           par chalta hai.
  ----------------------------------------------------------------------------

**Important:** `socket` middleware nahi hai. Ye ek individual WebSocket
connection ko represent karta hai.

## 6. Browser WebSocket client banayein

`client.html` create karein:

``` html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WebSocket Client</title>
</head>
<body>
    <input type="text" id="messageInput" placeholder="Enter message">
    <button id="sendBtn">Send</button>

    <script>
        // Browser ko Node.js WebSocket server se connect karein
        const socket = new WebSocket("ws://localhost:8080");

        const input = document.getElementById("messageInput");
        const sendBtn = document.getElementById("sendBtn");

        // Connection ban jaane ke baad chalta hai
        socket.addEventListener("open", () => {
            console.log("Connected to server!");
        });

        // Button click hone par message bhejein
        sendBtn.addEventListener("click", () => {
            const message = input.value.trim();

            if (message !== "" && socket.readyState === WebSocket.OPEN) {
                socket.send(message);
                input.value = "";
            }
        });

        // Server se message receive karein
        socket.addEventListener("message", (event) => {
            console.log("Server says:", event.data);
        });

        // Connection band hona detect karein
        socket.addEventListener("close", () => {
            console.log("Disconnected from server!");
        });

        // Connection errors detect karein
        socket.addEventListener("error", (error) => {
            console.log("WebSocket error:", error);
        });
    </script>
</body>
</html>
```

### Client-side events

  ----------------------------------------------------------------------------
  Event / method                           Matlab
  ---------------------------------------- -----------------------------------
  `new WebSocket("ws://localhost:8080")`   Server se WebSocket connection
                                           start karta hai.

  `open`                                   Connection ban jaane par fire hota
                                           hai.

  `message`                                Server se message aane par fire
                                           hota hai.

  `close`                                  Connection band hone par fire hota
                                           hai.

  `error`                                  WebSocket error aane par fire hota
                                           hai.

  `socket.send(data)`                      Server ko data bhejta hai.
  ----------------------------------------------------------------------------

### Event listeners alag kyun rakhein?

Har listener ko ek hi baar register karein, button-click callback ke
bahar. Agar `message` listener click callback ke andar register hoga, to
har click par ek aur listener add ho jaayega. Isse same incoming message
multiple times handle ho sakta hai.

## 7. One-to-one message: `socket.send()`

Jab server ye run karta hai:

``` javascript
socket.send("Hello!");
```

to message sirf usi client ko jaata hai jise wo particular `socket`
represent karta hai.

Ye automatically har connected client ko message **nahi** bhejta.

Example:

``` text
User A ── socket A ──┐
User B ── socket B ──┼── WebSocket server
User C ── socket C ──┘
```

Agar server `socketA.send("Hello")` call kare, to sirf User A ko milega.

## 8. Connected clients ko broadcast karna

Broadcasting ka matlab hai multiple connected clients ko message
bhejna.

WebSocket server ke `wss.clients` collection mein uske connected clients
hote hain.

``` javascript
socket.on("message", (message) => {
    for (const client of wss.clients) {
        client.send(message.toString());
    }
});
```

### Yahan kya hota hai?

-   `wss.clients` connected clients ka collection deta hai.
-   `for...of` har client par loop chalata hai.
-   `client.send()` us client ko message bhejta hai.

Agar 3 clients connected hain, to loop 3 baar chalega. Ye version sender
ko bhi message wapas bhejta hai.

### Sender ko chhodkar sabko broadcast karein

``` javascript
for (const client of wss.clients) {
    if (client !== socket) {
        client.send(message.toString());
    }
}
```

`client !== socket` check karta hai ki loop wala current client sender
nahi hai.

### Sirf open connections ko bhejein

``` javascript
for (const client of wss.clients) {
    if (
        client !== socket &&
        client.readyState === WebSocket.OPEN
    ) {
        client.send(message.toString());
    }
}
```

Ye do cheezein check karta hai: 1. Recipient sender nahi hai. 2.
Recipient ka connection open hai.

## 9. WebSocket `readyState`

`readyState` humein WebSocket connection ki current state batata hai.

  ---------------------------------------------------------------------------
                         Value Constant                 Matlab
  ---------------------------- ------------------------ ---------------------
                           `0` `WebSocket.CONNECTING`   Connection ban raha
                                                        hai.

                           `1` `WebSocket.OPEN`         Connection open hai
                                                        aur communication ke
                                                        liye ready hai.

                           `2` `WebSocket.CLOSING`      Connection band hone
                                                        ke process mein hai.

                           `3` `WebSocket.CLOSED`       Connection band hai.
  ---------------------------------------------------------------------------

Example:

``` javascript
if (client.readyState === WebSocket.OPEN) {
    client.send("Hello!");
}
```

`WebSocket.OPEN` ek predefined constant hai jiski value `1` hai.
Directly `1` likhne se named constant use karna zyada clear hai.

Bhejne se pehle hum ye check karte hain kyunki hum sirf usi connection
ko bhejna chahte hain jo abhi open hai.

## 10. Multiple browser clients ke saath testing

1.  `node server.js` se server start karein.
2.  `client.html` ko ek browser tab mein open karein.
3.  Same file ko doosre tab mein open karein.
4.  Har tab apna alag WebSocket connection banata hai.
5.  Ek tab se message bhejein aur doosre tab ka console check karein.

Sender ko exclude karne wale broadcast code ke saath: - Tab A message
bhejta hai. - Tab B ko milta hai. - Tab A ko apna broadcast nahi milta.

Har browser tab ek alag client connection hai.

## 11. Har client ko unique ID assign karna

Private messaging ke liye server ko kisi particular connected client ko
identify karne ka tareeka chahiye.

Node.js built-in `crypto` module mein `randomUUID()` provide karta hai:

``` javascript
const { randomUUID } = require("crypto");

wss.on("connection", (socket) => {
    const userId = randomUUID();

    // Ye ID is client ke socket se attach karein
    socket.userId = userId;

    console.log("New user connected:", userId);
});
```

`randomUUID()` ek UUID generate karta hai jise unique identifier ki
tarah use kar sakte hain.

Hum socket object par apni property, jaise `userId`, attach kar sakte
hain. Isse server us connection ke saath ek ID associate kar paata hai.

`Date.now()` bhi time-based number de sakta hai, lekin client
identifiers ke liye `randomUUID()` better fit hai kyunki wo UUIDs
generate karne ke liye hi design hua hai.

## 12. Assigned ID browser ko bhejna

Server naye connected client ko ID bhej sakta hai:

``` javascript
socket.send(JSON.stringify({
    type: "connected",
    userId: userId
}));
```

`JSON.stringify()` JavaScript object ko JSON string mein convert karta
hai taaki use message data ki tarah bheja ja sake.

Browser ise parse kar sakta hai:

``` javascript
socket.addEventListener("message", (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "connected") {
        console.log("Your user ID:", data.userId);
    }
});
```

`JSON.parse()` JSON string ko wapas JavaScript value mein convert karta
hai, usually ek object.

## 13. Private messaging

Private messaging ka matlab hai sabke bajaye kisi ek specific connected
client ko message bhejna.

Client is tarah ka object bhej sakta hai:

``` javascript
socket.send(JSON.stringify({
    type: "private",
    targetId: "target-user-id",
    text: "Hello!"
}));
```

Server incoming message ko parse karta hai, matching client ID dhoondta
hai, check karta hai ki connection open hai, aur message bhejta hai:

``` javascript
const message = JSON.parse(data.toString());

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
```

### Explanation

-   `message.targetId` intended recipient ko identify karta hai.
-   `client.userId === message.targetId` recipient ka socket dhoondta
    hai.
-   `client.readyState === WebSocket.OPEN` ensure karta hai ki
    recipient connected hai.
-   `client.send(...)` us ek client ko message bhejta hai.
-   `break` matching client milne ke baad loop rok deta hai.

Server ko wo case bhi handle karna chahiye jab target user connected na
ho. Ye demo abhi wo response nahi dikhata.

## 14. Private messages aur broadcasts dono support karna

Hum `type` property use karke server ko bata sakte hain ki usse kis
type ka message mila hai.

Private message example:

``` javascript
{
    type: "private",
    targetId: "target-user-id",
    text: "Hello"
}
```

Broadcast example:

``` javascript
{
    type: "broadcast",
    text: "Hello everyone"
}
```

Dono `JSON.stringify()` use karke JSON strings ke roop mein bheje jaate
hain.

Server-side par ek hi `message` listener dono types handle kar sakta
hai:

``` javascript
socket.on("message", (data) => {
    const message = JSON.parse(data.toString());

    if (message.type === "private") {
        // Target client dhoondein aur sirf usi ko bhejein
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
    } else if (message.type === "broadcast") {
        // Sender ko chhodkar sabhi open clients ko bhejein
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
```

**Ek hi message listener kyun use karein?** Private aur broadcast dono
messages same WebSocket `message` event se aate hain. Hum incoming data
ko ek baar parse karte hain, phir `message.type` se decide karte hain ki
kya karna hai.

## 15. Important fark: server code vs browser code

Server aur browser alag-alag environments hain.

### Server-side (`server.js`)

-   `require("ws")` use karta hai.
-   `wss` banata hai.
-   `wss.on("connection", ...)` handle karta hai.
-   `wss.clients` ka access rakhta hai.
-   `socket.userId` assign karta hai.
-   Messages ko connected clients tak route karta hai.

### Client-side (`client.html`)

-   Browser ki built-in `WebSocket` class use karta hai.
-   `new WebSocket("ws://localhost:8080")` se connect karta hai.
-   `open` aur `message` jaise browser events use karta hai.
-   `socket.send()` se data bhejta hai.
-   Server ke `wss` variable ka direct access nahi hota.

`wss.on("connection", ...)` ko browser JavaScript mein mat daalein. Wo
`server.js` mein hona chahiye.

## 16. Ab tak cover kiye gaye topics

-   [x] WebSockets kya hote hain
-   [x] HTTP vs WebSockets
-   [x] Polling concept
-   [x] WebSocket handshake aur lifecycle
-   [x] `ws` package install karna
-   [x] WebSocket server banana
-   [x] Browser client connect karna
-   [x] Messages bhejna aur receive karna
-   [x] `connection`, `open`, `message`, aur `close` events
-   [x] `wss.clients` se broadcasting
-   [x] Broadcast se sender ko exclude karna
-   [x] `readyState` aur `WebSocket.OPEN` check karna
-   [x] Multiple browser clients test karna
-   [x] `randomUUID()` se client ID generate karna
-   [x] ID ko socket ke saath associate karna
-   [x] Target ID use karke private messaging
-   [x] JSON messages se private aur broadcast messages mein fark karna

## 17. Jo topics abhi padhne baaki hain

Ye topics abhi poori tarah cover nahi hue:

1.  **Error handling** -- WebSocket errors ko safely handle karna.
2.  **Reconnection** -- Unexpected disconnection ke baad client ko
    reconnect karna.
3.  **Socket.io vs WebSocket** -- Inke differences aur kab kaunsa use
    karna hai samajhna.
4.  **Authentication** -- Verify karna ki kaun connect kar raha hai aur
    decide karna ki usse kya karne ki permission hai.
5.  **Practical chat project** -- Saare concepts ko ek zyada complete
    real-time chat application mein saath laana.

## 18. Important notes

-   Ye learning implementation hai, production-ready chat software
    nahi.
-   Incoming JSON aur message fields ko use karne se pehle validate
    karein. Invalid JSON se `JSON.parse()` error throw kar sakta hai.
-   Client ke diye hue user ID ko identity ka proof na maanein.
    Production authentication mein user ko server par verify karna
    zaroori hai.
-   Authorization checks add karein taaki users sirf wahi messages bhej
    sakein jinki unhe permission hai.
-   Message size limits, rate limits, safe logging, aur disconnect hone
    wale clients ko handle karne ke baare mein sochein.
-   Passwords, tokens ya doosre secrets kabhi public repository mein na
    daalein. Secret configuration ko environment variables mein rakhein.

------------------------------------------------------------------------

**Learning tip:** Har concept ko practise karne ke liye code ka ek chhota
hissa change karein, predict karein ki kya hoga, aur phir do ya zyada
browser tabs se test karein.
