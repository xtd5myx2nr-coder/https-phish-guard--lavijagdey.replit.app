import express from "express";
import auth from "../middleware/auth.js";
import Assignment from "../models/assignment.js";
const router = express.Router();
router.post("/",     auth, async (req,res) => { try { const a = await Assignment.find(req.body).sort({dueDate:1}); res.json({result:a}); } catch(e){res.status(500).json({error:e.message});} });
router.delete("/:id",auth, async (req,res) => { try { await Assignment.findByIdAndDelete(req.params.id); res.json({success:true}); } catch(e){res.status(500).json({error:e.message});} });
export default router;
