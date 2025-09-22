const express = require("express");
const cors = require("cors");
const app = express();

const imagenesRoutes = require("./routes/imagenes.routes");
const personasRoutes = require("./routes/personas.routes");
const productosRoutes = require("./routes/productos.routes");
const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");

// Middlewares
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Rutas
app.use("/api/imagenes", imagenesRoutes);
app.use("/api/personas", personasRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);

module.exports = app;
