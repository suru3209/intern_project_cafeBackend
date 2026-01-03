import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes";

declare module "express-session" {
  interface SessionData {
    userId?: string;
    role?: "USER" | "ADMIN";
  }
}

dotenv.config();

const app = express();

app.use(cors());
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

//port 8080
const PORT = process.env.PORT || 8080;

app.get("/", (req, res) => {
  res.send("hi suru i love coding");
});

app.listen(PORT, () => {
  console.log("server is running from post = ", PORT);
});
