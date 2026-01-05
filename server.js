const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const FILE_NAME = path.join(__dirname, "user.json");

app.use(express.json());

function readUsersData() {
  try {
    if (!fs.existsSync(FILE_NAME)) {
      fs.writeFileSync(FILE_NAME, "[]");
    }
    const data = fs.readFileSync(FILE_NAME, "utf8");
    return data.trim() ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function writeUsersData(users) {
  const tempFile = FILE_NAME + ".tmp";
  fs.writeFileSync(tempFile, JSON.stringify(users, null, 2));
  fs.renameSync(tempFile, FILE_NAME);
}

app.get("/users", (req, res) => {
  try {
    const users = readUsersData();
    res.status(200).json(users);
  } catch {
    res.status(500).json({ error: "Failed to read users" });
  }
});

app.get("/users/search", (req, res) => {
  const { city } = req.query;
  if (!city) {
    return res.status(200).json([]);
  }
  try {
    const users = readUsersData();
    const filteredUsers = users.filter(
      (userData) => userData.city.toLowerCase() === city.toLowerCase()
    );
    res.status(200).json(filteredUsers);
  } catch {
    res.status(500).json({ error: "Search failed" });
  }
});

app.get("/users/:id", (req, res) => {
  const { id } = req.params;
  try {
    const users = readUsersData();
    const user = users.find((data) => String(data.id) === String(id));
    if (!user) {
      return res.status(404).json({ error: "This user is not found" });
    }
    res.status(200).json(user);
  } catch {
    res.status(500).json({ error: "Failed to read user" });
  }
});

app.post("/users", (req, res) => {
  const { name, city } = req.body;
  if (!name || !city) {
    return res.status(400).json({ error: "name and city are required" });
  }
  try {
    const users = readUsersData();
    const maxId = users.reduce((max, u) => Math.max(max, u.id), 0);
    const newUser = { id: maxId + 1, name, city };
    users.push(newUser);
    writeUsersData(users);
    res.status(201).json(newUser);
  } catch {
    res.status(500).json({ error: "Failed to add user" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
