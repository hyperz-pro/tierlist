import React, { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const firebaseConfig = {
    apiKey: "AIzaSyAK7-pX2G3MNDoawP5zP3fnnMH4HDQad2E",
    authDomain: "tierlist-30977.firebaseapp.com",
    projectId: "tierlist-30977",
    storageBucket: "tierlist-30977.firebasestorage.app",
    messagingSenderId: "121606391247",
    appId: "1:121606391247:web:f378e982ea974c23d2beba",
    measurementId: "G-344RVV624N"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const tierOrder = ["S+", "S", "A", "B", "C", "D", "F", "UNRANKED"];
const tierColors = {
    "S+": "#FF5C5C",
    "S": "#FF914D",
    "A": "#FFD700",
    "B": "#A4FF5C",
    "C": "#5CFFB0",
    "D": "#5CE0FF",
    "F": "#A9A9A9",
    "UNRANKED": "#333333"
};

function App() {
    const [tiers, setTiers] = useState({});
    const [newPlayer, setNewPlayer] = useState("");
    const [admin, setAdmin] = useState(false);
    const [passwordInput, setPasswordInput] = useState("");

    useEffect(() => {
        const tierRef = ref(db, "tiers");
        onValue(tierRef, snapshot => {
            const data = snapshot.val() || {};
            setTiers(data);
        });
    }, []);

    const handleAddPlayer = () => {
        if (!newPlayer.trim()) return;
        const updatedTiers = { ...tiers };
        updatedTiers["UNRANKED"] = [...(updatedTiers["UNRANKED"] || []), newPlayer.trim()];
        set(ref(db, "tiers"), updatedTiers);
        setNewPlayer("");
    };

    const handleAdminPassword = () => {
        if (passwordInput === "fortnite123") {
            setAdmin(true);
            setPasswordInput("");
        } else {
            alert("Incorrect password");
        }
    };

    const onDragEnd = (result) => {
        if (!result.destination || !admin) return;

        const { source, destination, draggableId } = result;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        const updatedTiers = { ...tiers };
        updatedTiers[source.droppableId] = [...updatedTiers[source.droppableId]];
        updatedTiers[source.droppableId].splice(source.index, 1);
        updatedTiers[destination.droppableId] = [...(updatedTiers[destination.droppableId] || [])];
        updatedTiers[destination.droppableId].splice(destination.index, 0, draggableId);

        set(ref(db, "tiers"), updatedTiers);
    };

    return (
        <div style={{ backgroundColor: "black", minHeight: "100vh", padding: "2rem", color: "white" }}>
            <h1 style={{ textAlign: "center", marginBottom: "1rem" }}>Fortnite 1v1 Tier List</h1>

            {/* Add player */}
            <div style={{ display: "flex", marginBottom: "1rem" }}>
                <input
                    type="text"
                    value={newPlayer}
                    placeholder="Add new player"
                    onChange={(e) => setNewPlayer(e.target.value)}
                    style={{ padding: "0.5rem", marginRight: "0.5rem" }}
                />
                <button onClick={handleAddPlayer} style={{ padding: "0.5rem 1rem" }}>Add Player</button>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    {tierOrder.map((tier) => (
                        <div key={tier} style={{ display: "flex", minHeight: "80px" }}>
                            {/* Tier label */}
                            <div style={{
                                width: "100px",
                                backgroundColor: tierColors[tier],
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "bold",
                                color: "white",
                                fontSize: "1.2rem",
                            }}>
                                {tier}
                            </div>

                            {/* Player column */}
                            <Droppable droppableId={tier} direction="horizontal">
                                {(provided) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        style={{
                                            flex: 1,
                                            display: "flex",
                                            gap: "0.5rem",
                                            alignItems: "center",
                                            padding: "0.5rem",
                                            backgroundColor: "#111",
                                            minHeight: "80px",
                                            overflowX: "auto"
                                        }}
                                    >
                                        {(tiers[tier] || []).map((player, index) => (
                                            <Draggable key={player} draggableId={player} index={index}>
                                                {(provided) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        style={{
                                                            padding: "0.3rem 0.6rem",
                                                            backgroundColor: "#333",
                                                            color: "white",
                                                            borderRadius: "4px",
                                                            fontSize: "0.9rem",
                                                            whiteSpace: "nowrap",
                                                            ...provided.draggableProps.style
                                                        }}
                                                    >
                                                        {player}
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    ))}
                </div>
            </DragDropContext>

            {/* Admin password */}
            {!admin && (
                <div style={{ marginTop: "2rem" }}>
                    <input
                        type="password"
                        placeholder="Enter admin password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        style={{ padding: "0.5rem", marginRight: "0.5rem" }}
                    />
                    <button onClick={handleAdminPassword} style={{ padding: "0.5rem 1rem" }}>Unlock Admin</button>
                </div>
            )}
        </div>
    );
}

export default App;
