import { useState, useEffect } from "react";
import io from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [messageList, setMessageList] = useState([]);

  const [typing, setTyping] = useState(false);

  // const joinRoom = () => {
  //   if (username && room) {
  //     socket.emit("join_room", room);
  //     setJoined(true);
  //   }
  // };

  const joinRoom=()=>{
    console.log("join button clicked");

    if(username&& room){
      console.log("joining room :",room);

      socket.emit("join_room",room);
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message !== "") {
      const messageData = {
        room,
        author: username,
        message,
        time:
          new Date().getHours() +
          ":" +
          new Date().getMinutes(),
      };

      socket.emit("send_message", messageData);

      setMessageList((list) => [...list, messageData]);

      setMessage("");
      socket.emit("stop_typing", room);
    }
  };

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessageList((list) => [...list, data]);
    });

    socket.on("show_typing", () => {
      setTyping(true);
    });

    socket.on("hide_typing", () => {
      setTyping(false);
    });
  }, []);

  return (
    <div className="app">
      {!joined ? (
        <div className="joinChatContainer">
          <h2>Group Chat App</h2>

          <input
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            placeholder="Room ID"
            onChange={(e) => setRoom(e.target.value)}
          />

          <button onClick={joinRoom}>
            Join Chat
          </button>
        </div>
      ) : (
        <div className="chat-window">

          <div className="chat-header">
            <p>Room : {room}</p>
          </div>

          <div className="chat-body">
            {messageList.map((msg, index) => (
              <div key={index} className="message">
                <strong>{msg.author}</strong>
                <p>{msg.message}</p>
                <small>{msg.time}</small>
              </div>
            ))}
          </div>

          {typing && (
            <p className="typing">
              Someone is typing...
            </p>
          )}

          <div className="chat-footer">
            <input
              value={message}
              placeholder="Message..."
              onChange={(e) => {
                setMessage(e.target.value);

                socket.emit("typing", room);

                setTimeout(() => {
                  socket.emit("stop_typing", room);
                }, 1000);
              }}
            />

            <button onClick={sendMessage}>
              Send
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

export default App;