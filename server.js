const express = require("express");
const fs = require("fs");
const app = express();
const PORT = 3000;

app.use(express.json());

const BOOKS_FILE = "books.json";

// Root route
app.get("/", (req, res) => {
  res.send("✅ Welcome to the Books API! Use /books to see the list.");
});

function readBooks() {
  try {
    const data = fs.readFileSync(BOOKS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
}

function writeBooks(books) {
  try {
    fs.writeFileSync(BOOKS_FILE, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});

app.get("/books/available", (req, res) => {
  const books = readBooks().filter(book => book.available);
  res.json(books);
});

app.post("/books", (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || available === undefined) {
    return res.status(400).json({ message: "Invalid input" });
  }

  const books = readBooks();
  const newId = books.length ? books[books.length - 1].id + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

app.put("/books/:id", (req, res) => {
  const { id } = req.params;
  const { title, author, available } = req.body;
  const books = readBooks();
  const index = books.findIndex(b => b.id === parseInt(id));

  if (index === -1) {
    return res.status(404).json({ message: "Book not found" });
  }

  if (title !== undefined) books[index].title = title;
  if (author !== undefined) books[index].author = author;
  if (available !== undefined) books[index].available = available;

  writeBooks(books);
  res.json(books[index]);
});

app.delete("/books/:id", (req, res) => {
  const { id } = req.params;
  const books = readBooks();
  const index = books.findIndex(b => b.id === parseInt(id));

  if (index === -1) {
    return res.status(404).json({ message: "Book not found" });
  }

  const deleted = books.splice(index, 1)[0];
  writeBooks(books);

  res.json({ message: "Book deleted", book: deleted });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
