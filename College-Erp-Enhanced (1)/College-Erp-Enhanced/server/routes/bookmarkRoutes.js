import express from "express";
import auth from "../middleware/auth.js";
import Bookmark from "../models/bookmark.js";
const router = express.Router();
router.get("/:studentId", auth, async (req,res) => { try { const b = await Bookmark.find({student:req.params.studentId}).sort({createdAt:-1}); res.json({result:b}); } catch(e){res.status(500).json({error:e.message});} });
router.post("/",          auth, async (req,res) => { try { const b = await Bookmark.create(req.body); res.json({success:true,response:b}); } catch(e){res.status(500).json({error:e.message});} });
router.delete("/:id",     auth, async (req,res) => { try { await Bookmark.findByIdAndDelete(req.params.id); res.json({success:true}); } catch(e){res.status(500).json({error:e.message});} });
export default router;
