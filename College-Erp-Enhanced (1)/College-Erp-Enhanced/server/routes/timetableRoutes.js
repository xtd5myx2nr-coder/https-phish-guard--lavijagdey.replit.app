import express from "express";
import auth from "../middleware/auth.js";
import Timetable from "../models/timetable.js";
const router = express.Router();
router.post("/get",  auth, async (req,res) => { try { const t = await Timetable.findOne(req.body); res.json({result:t}); } catch(e){res.status(500).json({error:e.message});} });
router.post("/save", auth, async (req,res) => { try { const t = await Timetable.findOneAndUpdate({department:req.body.department,year:req.body.year,section:req.body.section},{$set:req.body},{upsert:true,new:true}); res.json({success:true,response:t}); } catch(e){res.status(500).json({error:e.message});} });
export default router;
