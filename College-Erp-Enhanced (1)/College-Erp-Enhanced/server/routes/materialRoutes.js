import express from "express";
import auth from "../middleware/auth.js";
import Material from "../models/material.js";
const router = express.Router();
router.post("/",     auth, async (req,res) => { try { const m = await Material.find(req.body).sort({createdAt:-1}); res.json({result:m}); } catch(e){res.status(500).json({error:e.message});} });
router.delete("/:id",auth, async (req,res) => { try { await Material.findByIdAndDelete(req.params.id); res.json({success:true}); } catch(e){res.status(500).json({error:e.message});} });
export default router;
