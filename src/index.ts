import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes";
import categoryRoutes from "./routes/category.routes";
import menuRoutes from "./routes/menu.routes";
import userRoutes from "./routes/user.routes";
import orderRoutes from "./routes/order.routes";
import adminOrderRoutes from "./routes/adminOrder.routes";
import invoiceRoutes from "./routes/invoice.routes";
import addressRoutes from "./routes/address.routes";
import http from "http";
import { initSocket } from "./socket";

declare module "express-session" {
  interface SessionData {
    userId?: string;
    role?: "USER" | "ADMIN";
  }
}

dotenv.config();

const app = express();

const server = http.createServer(app);

// 🔥 init socket
initSocket(server);

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    name: "aniicones.sid",
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/invoice", invoiceRoutes);
app.use("/api/addresses", addressRoutes);

//port 8080
const PORT = process.env.PORT || 8080;

app.get("/", (req, res) => {
  res.send("hi suru i love coding");
});

server.listen(PORT, () => {
  console.log("server is running from post = ", PORT);
});
