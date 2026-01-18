import bcrypt from "bcryptjs";
import prisma from "../config/db.js";
import { generateToken } from "../utils/jwt.js";


export const register = async (req, res) => {
const { email, password, role } = req.body;
const hashed = await bcrypt.hash(password, 10);


const user = await prisma.user.create({
data: { email, password: hashed, role }
});


res.json({ token: generateToken(user) });
};


export const login = async (req, res) => {
const { email, password } = req.body;


const user = await prisma.user.findUnique({ where: { email } });
if (!user) return res.status(404).json({ message: "User not found" });


const match = await bcrypt.compare(password, user.password);
if (!match) return res.status(401).json({ message: "Invalid credentials" });


res.json({ token: generateToken(user) });
};